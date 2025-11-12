import express, { Request, Response } from 'express';
import multer from 'multer'; // 1. multer 임포트
import { spawn } from 'child_process'; // 2. spawn 임포트
import path from 'path';
import fs from 'fs'; // 3. 파일 삭제를 위한 fs 임포트

const router = express.Router();

// 4. Multer 설정: 'uploads/' 디렉토리에 파일 저장
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.resolve(__dirname, '../../uploads');
    // uploads 폴더가 없으면 생성
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir); // 업로드 폴더 지정
  },
  filename: (req, file, cb) => {
    // 고유한 파일명 생성 (충돌 방지)
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage: storage });

// 5. POST /upload 엔드포인트 생성
// 'upload.single('timetableImage')' 미들웨어가 파일을 처리
// 'timetableImage'는 프론트엔드의 FormData 키와 일치해야 함
router.post('/', upload.single('timetableImage'), (req: Request, res: Response) => {

  // 6. 업로드된 파일 정보 확인
  if (!req.file) {
    return res.status(400).json({ error: '이미지 파일이 필요합니다.' });
  }

  // 7. 저장된 파일의 경로
  const imagePath = req.file.path; // 예: "uploads/1678886400000-time.jpg"

  // Python 스크립트 경로 (프로젝트 구조에 맞게 수정)
  const pythonScriptPath = path.resolve(__dirname, '../python/analyzeTimetable.py');

  console.log(`Python 스크립트 실행 경로: ${pythonScriptPath}`);

  // 8. Python 자식 프로세스 실행
  const pythonProcess = spawn('python', [ // 'python' 또는 'python3'
    pythonScriptPath, // [0]: 스크립트 경로
    imagePath,        // [1]: sys.argv[1] (방금 저장한 이미지 경로)
  ], {
    env: { ...process.env, "PYTHONIOENCODING": "UTF-8" }
  });

  let resultData = ''; // Python의 stdout(결과)
  let errorData = '';  // Python의 stderr(에러)

  // 9. Python 스크립트의 표준 출력(stdout) 수신
  pythonProcess.stdout.on('data', (data) => {
    resultData += data.toString();
  });

  // 10. Python 스크립트의 표준 에러(stderr) 수신
  pythonProcess.stderr.on('data', (data) => {
    console.error(`PYTHON STDERR: ${data.toString()}`);
    errorData += data.toString();
  });

  // 11. Python 스크립트 실행 완료
  pythonProcess.on('close', (code) => {

    // 13. (필수!) 서버에 저장했던 임시 이미지 파일 삭제
    fs.unlink(imagePath, (err) => {
      if (err) console.error('임시 파일 삭제 실패:', err);
    });

    // 12. 결과 처리
    if (code === 0) { // 성공 (종료 코드 0)
      try {
        const jsonData = JSON.parse(resultData);
        res.status(200).json(jsonData);
      } catch (e) {
        res.status(500).json({ error: 'Python 출력(JSON) 파싱 실패', details: resultData });
      }
    } else { // 실패 (종료 코드 1)
      res.status(500).json({ error: 'Python 스크립트 실행 실패', details: errorData });
    }
  });
});

export { router as timetableRouter };