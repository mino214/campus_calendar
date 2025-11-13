import os
import cv2
import numpy as np
import json
from google.cloud import vision
import sys

# KEY_PATH = "elegant-gearing-386011-58ce4b78b6b8.json"
# --- 이 부분을 이렇게 수정해야 합니다 ---
# 스크립트 파일(__file__)의 현재 실제 경로를 가져옴
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__)) 
# 스크립트가 있는 폴더(SCRIPT_DIR)와 .json 파일 이름을 합쳐서 절대 경로 생성
KEY_PATH = os.path.join(SCRIPT_DIR, "elegant-gearing-386011-58ce4b78b6b8.json")

def get_text_from_cropped_image(image_bytes, client):
    """잘라낸 이미지 조각(bytes)을 받아 텍스트를 반환하는 도우미 함수"""
    image = vision.Image(content=image_bytes)
    response = client.document_text_detection(image=image)
    if response.error.message: return ""
    return " ".join(response.text_annotations[0].description.splitlines()) if response.text_annotations else ""

def format_time(hour_float):
    """소수점 형태의 시간을 'HH:MM' 형식으로 변환 (e.g., 9.5 -> "09:30")"""
    hours = int(hour_float)
    minutes = int(round((hour_float - hours) * 60))
    if minutes >= 60:
        hours += (minutes // 60)
        minutes %= 60
    return f"{hours:02d}:{minutes:02d}"

def analyze_timetable_final(image_path, debug_mode=False):
    """
    가장 안정적인 기준점(9시, 10시)을 기반으로 격자를 계산하는 최종 함수
    """
    client = vision.ImageAnnotatorClient.from_service_account_file(KEY_PATH)

    with open(image_path, 'rb') as image_file:
        content = image_file.read()
    
    full_image_vision = vision.Image(content=content)
    full_response = client.document_text_detection(image=full_image_vision)
    annotations = full_response.text_annotations[1:]

    original_image_cv = cv2.imread(image_path)
    debug_image = original_image_cv.copy() if debug_mode else None

    # --- 1. OCR로 요일과 '9시', '10시' 위치 찾기 ---
    days = ['월', '화', '수', '목', '금', '토', '일']
    day_labels = [{"text": item.description, "x": sum(v.x for v in item.bounding_poly.vertices) / 4} for item in annotations if item.description in days]
    
    time_coords = {item.description: min(v.y for v in item.bounding_poly.vertices) for item in annotations if item.description in ['9', '10']}

    if not day_labels or '9' not in time_coords or '10' not in time_coords:
        return {"error": "이미지에서 필수 기준점(요일, 9시, 10시)을 찾지 못했습니다."}

    # --- 2. '9시'와 '10시' 간격으로 '한 시간 높이'와 기준점 확정 ---
    y_9am_anchor = time_coords['9']
    y_10am = time_coords['10']
    pixels_per_hour = y_10am - y_9am_anchor

    if pixels_per_hour <= 0:
        return {"error": "시간 높이를 계산할 수 없습니다."}

    # --- 3. OpenCV로 강의 블록 찾기 ---
    grayscale_image = cv2.cvtColor(original_image_cv, cv2.COLOR_BGR2GRAY)
    _, binary_image = cv2.threshold(grayscale_image, 225, 255, cv2.THRESH_BINARY_INV)
    contours, _ = cv2.findContours(binary_image, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    final_timetable = {day["text"]: [] for day in day_labels}
    
    # --- 4. 확정된 격자 정보로 블록 분석 ---
    for contour in contours:
        if cv2.contourArea(contour) < 500: continue
        x, y, w, h = cv2.boundingRect(contour)

        if debug_mode: cv2.rectangle(debug_image, (x, y), (x + w, y + h), (0, 255, 0), 2)

        cropped_image_data = original_image_cv[y:y+h, x:x+w]
        _, image_bytes = cv2.imencode('.png', cropped_image_data)
        lecture_text = get_text_from_cropped_image(image_bytes.tobytes(), client)
        if not lecture_text: continue

        block_center_x = x + w / 2
        closest_day = min(day_labels, key=lambda d: abs(d['x'] - block_center_x))['text']
        
        start_hour_float = 9.0 + (y - y_9am_anchor) / pixels_per_hour
        quantized_start_hour = round(start_hour_float * 2) / 2.0
        
        duration_float = h / pixels_per_hour
        quantized_duration = round(duration_float * 2) / 2.0

        final_timetable[closest_day].append({
            "start_time": format_time(quantized_start_hour),
            "duration_hours": quantized_duration,
            "info": lecture_text.strip()
        })

    for day in final_timetable:
        final_timetable[day].sort(key=lambda item: item['start_time'])

    if debug_mode:
        cv2.imwrite("debug_output_final.png", debug_image)
        # print("디버그 이미지 'debug_output_final.png'가 저장되었습니다.")

    return final_timetable


# --- Node.js 연동을 위한 핵심 수정 부분 ---
if __name__ == '__main__':
    try:
        # 1. Node.js에서 전달한 인자(파일 경로) 받기
        if len(sys.argv) < 2:
            raise ValueError("이미지 파일 경로가 필요합니다.")
        
        image_file_path = sys.argv[1] # 첫 번째 인자로 파일 경로를 받음

        # 2. 필수 파일 존재 여부 확인
        if not os.path.exists(KEY_PATH):
            raise FileNotFoundError(f"서비스 계정 키 파일 '{KEY_PATH}'을(를) 찾을 수 없습니다.")
        
        if not os.path.exists(image_file_path):
            raise FileNotFoundError(f"이미지 파일 '{image_file_path}'을(를) 찾을 수 없습니다.")

        # 3. 메인 함수 실행
        timetable_data = analyze_timetable_final(image_file_path)
        
        # 4. 성공 시: 결과를 JSON으로 변환하여 stdout으로 출력
        print(json.dumps(timetable_data, indent=2, ensure_ascii=False))

    except Exception as e:
        # 5. 실패 시: 에러 메시지를 JSON 형태로 stderr로 출력
        error_output = {"error": str(e)}
        print(json.dumps(error_output, ensure_ascii=False), file=sys.stderr)
        sys.exit(1) # 비정상 종료 코드
