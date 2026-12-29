<template>
  <el-card
    :shadow="isSubtask?'never':'hover'"
    :class="isSubtask?'subtask-list-card':'default-list-card'"
  >
    <template v-if="!isSubtask">
      <div slot="header" class="judge-case-header">
        <span class="panel-title home-title">{{$t('m.Test_point_details')}}</span>
        <el-tag v-if="downloadQuota && !isSubtask" size="small" type="info">{{ $t('m.Case_DownloadQuota', { used: downloadQuota.used, limit: downloadQuota.limit }) }}</el-tag>
      </div>
    </template>
    <el-row :gutter="10">
      <el-col
        :xs="24"
        :sm="8"
        :md="6"
        :lg="3"
        v-for="(item, index) in judgeCaseList"
        :key="index"
      >
        <el-tooltip placement="top">
          <div slot="content">
            <template v-if="item.inputData">
              {{ $t('m.Input_File') }}：{{ item.inputData }}<br />
            </template>

            <template v-if="item.outputData">
              {{ $t('m.Output_File') }}：{{ item.outputData }}<br />
            </template>

            {{ $t('m.Case_tips') }}：{{
                  item.userOutput ? item.userOutput : $t('m.Nothing')
                }}
          </div>
          <div
            class="test-detail-item"
            :style="getTestCaseResultColor(item.status)"
            v-if="item.status == JUDGE_STATUS_RESERVE.ac"
          >
            <span>Test #{{ index + 1 }}:</span>
            <h2 v-if="item.status != -4">{{ JUDGE_STATUS[item.status]['short'] }}</h2>
            <h2 v-else>Skipped</h2>
            <div style="text-align:center;">
              {{ submissionTimeFormat(item.time) }}/{{ submissionMemoryFormat(item.memory) }}
            </div>
            <div class="test-run-static">
              <span v-if="item.score != null">
                {{ item.score }} pts <i class="el-icon-success"></i>
              </span>
              <span v-else>
                <i class="el-icon-success"></i>
              </span>
            </div>
            <el-button
              v-if="downloadQuota && submitId && item.id != null"
              class="case-download-button"
              type="primary"
              size="mini"
              icon="el-icon-download"
              :disabled="!canDownloadCase(item)"
              :title="canDownloadCase(item) ? '' : $t('m.Case_DownloadQuotaExceeded')"
              @click.stop="downloadCase(item)"
            >{{ $t('m.Case_Download') }}</el-button>
          </div>

          <div
            class="test-detail-item"
            :style="getTestCaseResultColor(item.status)"
            v-else
          >
            <span>Test #{{ index + 1 }}: </span>
            <h2 v-if="item.status != -4">{{ JUDGE_STATUS[item.status]['short'] }}</h2>
            <h2 v-else>Skipped</h2>
            <div style="text-align:center;">
              {{ submissionTimeFormat(item.time) }}/{{ submissionMemoryFormat(item.memory) }}
            </div>
            <div class="test-run-static">
              <span v-if="item.score != null">
                {{ item.score }} pts <i class="el-icon-error"></i>
              </span>
              <span v-else>
                <i class="el-icon-error"></i>
              </span>
            </div>
            <el-button
              v-if="downloadQuota && submitId && item.id != null"
              class="case-download-button"
              type="primary"
              size="mini"
              icon="el-icon-download"
              :disabled="!canDownloadCase(item)"
              :title="canDownloadCase(item) ? '' : $t('m.Case_DownloadQuotaExceeded')"
              @click.stop="downloadCase(item)"
            >{{ $t('m.Case_Download') }}</el-button>
          </div>
        </el-tooltip>
      </el-col>
    </el-row>
  </el-card>
</template>

<script>
import api from "@/common/api";
import utils from "@/common/utils";
import myMessage from "@/common/message";
import { JUDGE_STATUS, JUDGE_STATUS_RESERVE } from "@/common/constants";
export default {
  name: "judgeCase",
  props: {
    judgeCaseList: {
      required: true,
      type: Array,
    },
    isSubtask: {
      default: false,
      type: Boolean,
    },
    submitId: {
      type: [String, Number],
      default: '',
    },
    downloadQuota: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      JUDGE_STATUS: {},
      JUDGE_STATUS_RESERVE: {},
    };
  },
  created() {
    this.JUDGE_STATUS = Object.assign({}, JUDGE_STATUS);
    this.JUDGE_STATUS_RESERVE = Object.assign({}, JUDGE_STATUS_RESERVE);
  },
  methods: {
    isCaseUnlocked(item) {
      const unlocked = this.downloadQuota && this.downloadQuota.unlocked
      return Boolean(unlocked && item && item.id != null && unlocked[String(item.id)])
    },
    canDownloadCase(item) {
      if (!this.downloadQuota || !item || item.id == null || !this.submitId) return false
      if (this.isCaseUnlocked(item)) return true
      const used = Number(this.downloadQuota.used)
      const limit = Number(this.downloadQuota.limit)
      return Number.isFinite(used) && Number.isFinite(limit) && used < limit
    },
    async downloadCase(item) {
      if (!this.canDownloadCase(item)) return
      try {
        const response = await api.downloadWrongCase(this.submitId, item.id)
        const contentType = String(response.headers && response.headers['content-type'] || '').toLowerCase()
        let payload = null
        if (response.data instanceof Blob && contentType.includes('json')) {
          try { payload = JSON.parse(await response.data.text()) } catch (error) { payload = null }
        }
        if (response.status !== 200 || (payload && Number(payload.status) !== 200)) {
          myMessage.error(payload && payload.msg ? payload.msg : this.$t('m.Error'))
          return
        }
        const disposition = response.headers && response.headers['content-disposition'] || ''
        const encodedName = disposition.match(/filename\*=UTF-8''([^;]+)/i)
        const plainName = disposition.match(/filename="?([^";]+)"?/i)
        const filename = encodedName ? decodeURIComponent(encodedName[1]) : plainName ? plainName[1] : `test-case-${item.id}.zip`
        const blob = response.data instanceof Blob ? response.data : new Blob([response.data], { type: contentType || 'application/octet-stream' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.setTimeout(() => window.URL.revokeObjectURL(url), 1000)
        myMessage.success(this.$t('m.Case_DownloadSuccess'))
        this.$emit('case-downloaded')
      } catch (error) {
        // The shared API interceptor already reports transport errors.
      }
    },
    submissionTimeFormat(time) {
      return utils.submissionTimeFormat(time);
    },
    submissionMemoryFormat(memory) {
      return utils.submissionMemoryFormat(memory);
    },
    getTestCaseResultColor(status) {
      return (
        "color:" +
        this.JUDGE_STATUS[status]["rgb"] +
        "!important;border-color:" +
        this.JUDGE_STATUS[status]["rgb"] +
        "!important"
      );
    },
  },
};
</script>

<style scoped>
.judge-case-header { display:flex; align-items:center; justify-content:space-between; gap:10px; }
.case-download-button { margin-top:6px; }
.el-row--flex {
  flex-wrap: wrap;
}
.el-col {
  padding-left: 5px !important;
  padding-right: 5px !important;
}

.test-detail-item {
  width: 100%;
  padding: 5px;
  font-size: 14px;
  display: inline-block;
  vertical-align: top;
  border-radius: 3px;
  border: 1px solid #ff431e;
  border-left: 3px solid #ff431e;
  color: #ff431e;
  margin: 0 0 10px 0;
}
.test-detail-item h2 {
  font-weight: bolder;
  text-align: center;
  margin: 2px;
  padding: 0;
}
.test-detail-item > span {
  margin-right: 10px;
}
.test-run-static {
  text-align: center;
}
.test-detail-item.done {
  border-color: #25bb9b;
  color: #25bb9b;
}
.subtask-list-card {
  margin: 0em 1em 1.5em;
  border-color: rgba(34, 36, 38, 0.15);
  box-shadow: 0 1px 2px 0 rgb(34 36 38 / 15%);
}
.default-list-card {
  margin-top: 13px;
}
</style>