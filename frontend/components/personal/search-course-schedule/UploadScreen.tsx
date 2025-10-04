// FIXME : 현재 expo-router를 이용해서 화면 전환을 하고 
// 있으므로, 다른 팀원들이 사용하는 네이게이터 형태로 바꿔야함
// 여긴 좀 바꿀게 많아서 router 제거 못함
// TODO  : 서버 연결 후 테스트 필요

// 사진을 업로드 하는 뷰


import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router"; // 여기 변경 필요 (라우팅 사용) 
import React, { useState } from "react";
import { ActivityIndicator, Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const UPLOAD_URL = "https://your.api.example/upload"; // ← 백엔드 업로드 포인트

export default function UploadScreen() {
  const router = useRouter(); // 여기 변경 필요 (라우팅 사용) 
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFilePick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setSelectedFile(result.assets[0].uri);
    }
  };

  // uri -> { uri, name, type } 로 포장
  const toFormDataFile = (uri: string) => {
    const nameFromUri = uri.split("/").pop() || "upload.jpg";
    const ext = (nameFromUri.split(".").pop() || "").toLowerCase();
    const fallbackType = ext === "png" ? "image/png"
                      : ext === "webp" ? "image/webp"
                      : "image/jpeg";

    return {
      uri,               // RN/Expo에서 이 형식 필수
      name: nameFromUri, // 서버에서 저장할 파일명 힌트
      type: fallbackType // 서버가 MIME 헤더 참조
    } as any;            // RN FormData 규약
  };

  const uploadImage = async (uri: string) => {
    const form = new FormData();
    form.append("file", toFormDataFile(uri)); // 서버에서 req.file / "file" 필드로 받도록

    // 필요하면 추가 필드도 같이 보낼 수 있음
    // form.append("userId", "123");
    // form.append("category", "timetable");

    const res = await fetch(UPLOAD_URL, {
      method: "POST",
      body: form,
      // headers: { Authorization: `Bearer ${token}` }, // 인증 필요시만
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Upload failed: ${res.status} ${text}`);
    }

    // 서버 응답 형식에 맞게 파싱
    // 예: { url: "https://cdn.../file.jpg", id: "abc123" }
    const data = await res.json().catch(() => ({}));
    return data;
  };

  const handleNextClick = async () => {
    if (!selectedFile) return;
    try {
      setUploading(true);
      const result = await uploadImage(selectedFile);
      console.log("Uploaded:", result);

      // 업로드 결과를 다음 화면으로 전달(필요시)
      router.push({
        pathname: "/Confirm-Timetable",
        params: {
          uploadedUrl: result?.url ?? "",
          uploadedId: result?.id ?? "",
        },
      });
    } catch (e: any) {
      console.error(e);
      Alert.alert("업로드 실패", e?.message ?? "잠시 후 다시 시도해주세요.");
    } finally {
      setUploading(false);

      // 원래는 넘어가면 안되는데 백엔드가 구현이 안되어 있으니까 넘어 가는 거임 , 원래 이러면 안됨 
      router.push({
      pathname: "/Confirm-Timetable",
      params: {
        uploadedUrl: selectedFile, // 일단 로컬 uri라도 전달, 여기 변경 필요 (라우팅 사용) 
      },
    });
     // 여기 까지 
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>수업 시간표 사진을{"\n"}업로드해주세요</Text>

      <TouchableOpacity style={styles.uploadBox} onPress={handleFilePick} disabled={uploading}>
        {selectedFile ? (
          <Image source={{ uri: selectedFile }} style={styles.preview} resizeMode="cover" />
        ) : (
          <Text style={styles.plusIcon}>＋</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.nextButton, (!selectedFile || uploading) && styles.disabled]}
        onPress={handleNextClick}
        disabled={!selectedFile || uploading} >
        {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.nextText}>Next</Text>}
      </TouchableOpacity>

      {selectedFile && !uploading && ( 
        <View style={styles.fileInfo}>
          <Text style={styles.fileName}>Selected: {selectedFile.split("/").pop()}</Text>
        </View>
      )}
    </View>
  );
}

// 스타일

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 0,
    borderBottomColor: "#eee",
  },
  container: { flex: 1, backgroundColor: "#fff", alignItems: "center" },
  title: { marginTop: 160, fontSize: 24, textAlign: "center", opacity: 0.8 },
  uploadBox: {
    marginTop: 40, width: 158, height: 155, backgroundColor: "#d9d9d9",
    borderRadius: 20, opacity: 0.8, justifyContent: "center", alignItems: "center",
  },
  plusIcon: { fontSize: 48, color: "#555" },
  preview: { width: "100%", height: "100%", borderRadius: 20 },
  nextButton: {
    position: "absolute", bottom: 100, width: 167, height: 44, borderRadius: 40,
    backgroundColor: "#007AFF", justifyContent: "center", alignItems: "center",
  },
  nextText: { color: "#fff", fontSize: 16 },
  disabled: { backgroundColor: "#ccc" },
  fileInfo: { position: "absolute", bottom: 160, alignItems: "center" },
  fileName: { fontSize: 12, color: "#555" },
});