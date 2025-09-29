# --- 1. 빌드 단계 (Builder Stage) ---
# TypeScript를 JavaScript로 컴파일하는 역할
FROM node:18-alpine AS builder

# 작업 디렉토리 설정
WORKDIR /app

# package.json과 package-lock.json을 먼저 복사하여 캐싱 활용
COPY package*.json ./

# 모든 의존성 설치 (개발용 포함)
RUN npm install

# [중요] node_modules의 실행 파일에 실행 권한 부여 (Permission denied 오류 해결)
RUN chmod +x -R node_modules/.bin/

# 나머지 모든 소스 코드를 복사
COPY . .

# TypeScript 빌드 실행 (package.json의 "build" 스크립트)
RUN npm run build


# --- 2. 운영 단계 (Production Stage) ---
# 실제 서버를 실행할 최종 이미지
FROM node:18-alpine

WORKDIR /app

# 운영에 필요한 패키지만 다시 설치 (개발용 패키지 제외)
COPY package*.json ./
RUN npm install --omit=dev

# 빌드 단계에서 생성된 'dist' 폴더를 복사
COPY --from=builder /app/dist ./dist

# Railway가 제공할 PORT 환경변수를 사용 (3000은 예시)
EXPOSE 3000

# 서버 시작 명령어 실행 (package.json의 "start" 스크립트)
CMD ["npm", "start"]