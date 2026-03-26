<template>
  <div class="home">
    <div class="header">
      <h1>File Preview System</h1>
      <p>Upload and preview PDF, DOCX, XLSX, JPG, and PNG files</p>
    </div>

    <div class="upload-section">
      <el-upload
        class="upload-area"
        drag
        :auto-upload="false"
        :show-file-list="false"
        :on-change="handleFileChange"
        :accept="acceptedFileTypes"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          Drop file here or <em>click to upload</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            Supported formats: PDF, DOCX, XLSX, JPG, PNG
          </div>
        </template>
      </el-upload>

      <div class="file-info" v-if="selectedFile">
        <el-card>
          <template #header>
            <div class="file-info-header">
              <span>Selected File</span>
              <el-button type="danger" size="small" @click="clearFile">
                <el-icon><delete /></el-icon>
                Remove
              </el-button>
            </div>
          </template>
          <div class="file-details">
            <p><strong>Name:</strong> {{ selectedFile.name }}</p>
            <p><strong>Size:</strong> {{ formatFileSize(selectedFile.size) }}</p>
            <p><strong>Type:</strong> {{ getFileType(selectedFile) }}</p>
          </div>
        </el-card>
      </div>
    </div>

    <div class="preview-section">
      <FilePreview :file="selectedFile" @clear="clearFile" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { UploadFilled, Delete } from '@element-plus/icons-vue'
import FilePreview from '../components/FilePreview.vue'
import { filePreviewUtils } from '../utils/filePreview'

const selectedFile = ref(null)

const acceptedFileTypes = '.pdf,.docx,.xlsx,.jpg,.jpeg,.png'

const handleFileChange = (file) => {
  const rawFile = file.raw
  const fileType = filePreviewUtils.getFileType(rawFile)

  if (fileType === 'unsupported') {
    ElMessage.error('Unsupported file type. Please select PDF, DOCX, XLSX, JPG, or PNG files.')
    return
  }

  selectedFile.value = rawFile
  ElMessage.success(`File "${rawFile.name}" selected successfully!`)
}

const clearFile = () => {
  selectedFile.value = null
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getFileType = (file) => {
  return filePreviewUtils.getFileType(file).toUpperCase()
}
</script>

<style scoped>
.home {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  text-align: center;
  margin-bottom: 40px;
}

.header h1 {
  color: #303133;
  margin-bottom: 10px;
  font-size: 2.5em;
}

.header p {
  color: #606266;
  font-size: 1.1em;
}

.upload-section {
  margin-bottom: 40px;
}

.upload-area {
  margin-bottom: 20px;
}

.file-info {
  margin-top: 20px;
}

.file-info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.file-details p {
  margin: 8px 0;
  color: #606266;
}

.preview-section {
  margin-top: 30px;
}

/* Responsive design */
@media (max-width: 768px) {
  .home {
    padding: 15px;
  }

  .header h1 {
    font-size: 2em;
  }

  .upload-section {
    margin-bottom: 30px;
  }
}
</style>