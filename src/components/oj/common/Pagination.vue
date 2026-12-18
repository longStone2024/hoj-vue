<template>
  <div class="page">
    <el-pagination
      background
      :small="isMobile"
      :total="paginationTotal"
      :pager-count="5"
      :page-size="pageSize"
      @current-change="onChange"
      @size-change="onPageSizeChange"
      :layout="resolvedLayout"
      :page-sizes="pageSizes"
      :current-page="current"
      :hide-on-single-page="total === 0 && !showUnknownSubmissionJumper"
    ></el-pagination>
  </div>
</template>

<script>
import { getSelectedOj } from '@/common/oj'
import { getPageRepairConfig, PAGE_REPAIR_SETTINGS_EVENT } from '@/common/pageRepair'

export default {
  name: 'pagination',
  props: {
    total: {
      required: true,
      type: Number,
    },
    pageSize: {
      required: false,
      type: Number,
    },
    pageSizes: {
      required: false,
      type: Array,
      default: [10, 15, 30, 50, 100],
    },
    showSizer: {
      required: false,
      type: Boolean,
      default: false,
    },
    current: {
      required: false,
      type: Number,
    },
    layout: {
      require: false,
      type: String,
      default: 'prev, pager, next',
    },
    isMobile: {
      type: Boolean,
      default: false,
    },
    pageMode: {
      type: String,
      default: 'other',
    },
    unknownPageCount: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return { repairConfig: getPageRepairConfig(getSelectedOj()) }
  },
  computed: {
    showUnknownSubmissionJumper() {
      return this.pageMode === 'submission' && this.unknownPageCount && this.repairConfig.submissionJump
    },
    paginationTotal() {
      // Element UI caps the jumper at page 1 when total=0. Null marks the page count
      // as unknown, allowing a manual page jump without pretending an API total exists.
      return this.showUnknownSubmissionJumper ? null : this.total
    },
    resolvedLayout() {
      const parts = String(this.layout || '').split(',').map(part => part.trim()).filter(Boolean)
      if (this.pageMode === 'submission' && this.repairConfig.submissionJump) {
        return 'jumper, prev, next, sizes'
      }
      if (this.pageMode !== 'submission' && this.repairConfig.otherPagerJump && !parts.includes('jumper')) {
        parts.push('jumper')
      }
      return parts.join(', ')
    }
  },
  created() {
    window.addEventListener(PAGE_REPAIR_SETTINGS_EVENT, this.refreshRepairConfig)
    let screenWidth = window.screen.width;
    if (screenWidth < 768) {
      this.isMobile = true;
    } else {
      this.isMobile = false;
    }
  },
  beforeDestroy() {
    window.removeEventListener(PAGE_REPAIR_SETTINGS_EVENT, this.refreshRepairConfig)
  },
  methods: {
    refreshRepairConfig() {
      this.repairConfig = getPageRepairConfig(getSelectedOj())
    },
    onChange(page) {
      if (page < 1) {
        page = 1;
      }
      this.$emit('update:current', page);
      this.$emit('on-change', page);
    },
    onPageSizeChange(pageSize) {
      this.$emit('update:pageSize', pageSize);
      this.$emit('on-page-size-change', pageSize);
    },
  },
};
</script>

<style scoped>
.page {
  margin: 20px;
  margin-right: 0px;
  float: right;
}
.el-pagination {
  padding-right: 0px !important;
}
/deep/.el-pagination__sizes {
  margin: 0px !important;
}
/deep/.el-pagination .el-select .el-input {
  margin-right: 0px !important;
}
</style>
