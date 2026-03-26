<template>
  <div class="file-preview-container">
    <div v-if="loading" class="loading">
      <el-loading text="Loading file preview..." />
    </div>

    <div v-else-if="error" class="error">
      <el-alert
        title="Preview Error"
        type="error"
        :description="error"
        show-icon
      />
    </div>

    <div v-else-if="previewData" class="preview-content">
      <div class="preview-header">
        <h2>{{ previewData.title }}</h2>
        <el-button type="primary" @click="clearPreview">
          <el-icon><Close /></el-icon>
          Clear
        </el-button>
      </div>
      <div class="preview-body" v-html="previewData.content"></div>
    </div>

    <div v-else class="no-preview">
      <el-empty description="No file selected for preview" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { filePreviewUtils } from '../utils/filePreview'
import { Close } from '@element-plus/icons-vue'

const props = defineProps({
  file: {
    type: File,
    default: null
  }
})

const emit = defineEmits(['clear'])

const loading = ref(false)
const error = ref('')
const previewData = ref(null)

const generatePreview = async (file) => {
  if (!file) {
    previewData.value = null
    return
  }

  loading.value = true
  error.value = ''

  try {
    const result = await filePreviewUtils.previewFile(file)
    previewData.value = result
  } catch (err) {
    error.value = err.message
    previewData.value = null
  } finally {
    loading.value = false
  }
}

const clearPreview = () => {
  previewData.value = null
  error.value = ''
  emit('clear')
}

// Watch for file changes
import { watch } from 'vue'
watch(() => props.file, (newFile) => {
  generatePreview(newFile)
}, { immediate: true })
</script>

<style scoped>
.file-preview-container {
  width: 100%;
  min-height: 400px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 20px;
  background-color: #fff;
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.error {
  margin-bottom: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.preview-header h2 {
  margin: 0;
  color: #303133;
  font-size: 18px;
}

.preview-body {
  overflow: auto;
  max-height: 600px;
}

.no-preview {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

/* PDF Preview Styles */
:deep(.pdf-preview) {
  text-align: center;
}

:deep(.pdf-preview h3) {
  margin-bottom: 15px;
  color: #409eff;
}

/* DOCX Preview Styles */
:deep(.docx-preview) {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.6;
}

:deep(.docx-preview h3) {
  margin-bottom: 15px;
  color: #409eff;
}

/* XLSX Preview Styles */
:deep(.xlsx-preview) {
  overflow-x: auto;
}

:deep(.xlsx-preview h3) {
  margin-bottom: 15px;
  color: #409eff;
}

:deep(.xlsx-preview table) {
  border-collapse: collapse;
  width: 100%;
  font-size: 14px;
}

:deep(.xlsx-preview th),
:deep(.xlsx-preview td) {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}

:deep(.xlsx-preview th) {
  background-color: #f5f7fa;
  font-weight: bold;
}

/* Image Preview Styles */
:deep(.image-preview) {
  text-align: center;
}

:deep(.image-preview h3) {
  margin-bottom: 15px;
  color: #409eff;
}

:deep(.image-preview img) {
  border: 1px solid #eee;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}
</style>