import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import apiClient from "../../apiClient";

export default function LectureImgUploadScreen({ navigation }: any) { 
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
                      : ext === "jpeg" ? "image/jpeg"
                      : "image/jpg";

    return {
      uri,               // RN/Expo에서 이 형식 필수
      name: nameFromUri, // 서버에서 저장할 파일명 힌트
      type: fallbackType // 서버가 MIME 헤더 참조
    } as any;            // RN FormData 규약
  };

  const uploadImage = async (uri: string) => {
    const form = new FormData();
    form.append("timetableImage", toFormDataFile(uri)); // 서버에서 req.file / "file" 필드로 받도록

    // 필요하면 추가 필드도 같이 보낼 수 있음
    // form.append("userId", "123");
    // form.append("category", "timetable");

    try {
      const response = await apiClient.post(`/analyzeTimetable`, form, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // 서버 응답 데이터 반환
      // 형식: { "월": [...], "화": [...], ... }
      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || "업로드 실패";
      throw new Error(errorMessage);
    }
  };

  const handleNextClick = async () => {
    if (!selectedFile) return;
    try {
      setUploading(true);
      const result = await uploadImage(selectedFile);
      console.log("Uploaded:", result);

      // 업로드 결과를 다음 화면으로 전달
      // result 형식: { "월": [...], "화": [...], ... }
      navigation.navigate("AddLectureBulk", {
        timetableData: result, // 객체 형태로 직접 전달
      });
    } catch (e: any) {
      console.error(e);
      Alert.alert("업로드 실패", e?.message ?? "잠시 후 다시 시도해주세요.");
    } finally {
      setUploading(false);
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