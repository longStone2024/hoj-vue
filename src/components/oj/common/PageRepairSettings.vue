<template>
  <section class="page-repair-settings">
    <div class="settings-intro">
      <div>
        <h2>页面修复与实用性</h2>
        <p>配置按 OJ 实例分别保存在本地；全部功能默认关闭。</p>
      </div>
      <el-tag size="mini" type="info">{{ ojOrigin || '尚未选择 OJ' }}</el-tag>
    </div>
    <el-card shadow="never" class="repair-card">
      <div slot="header" class="card-heading"><strong>基本修复</strong><span>处理影响页面正常使用的问题</span></div>
      <div class="repair-row">
        <div><strong>评测列表页码过多时使用跳转组件</strong><p>隐藏直接选页的页码按钮，改用“跳转到第几页”，避免页码过多导致页面异常。</p><small>严重问题</small></div>
        <el-switch v-model="config.submissionJump" :disabled="!ojOrigin" active-text="启用" inactive-text="关闭" aria-label="启用评测列表页码跳转修复"></el-switch>
      </div>
    </el-card>
    <el-card shadow="never" class="repair-card">
      <div slot="header" class="card-heading"><strong>实用性修复</strong><span>为其他页面的分页器添加页码跳转输入框</span></div>
      <div class="repair-row">
        <div><strong>其他页面分页器支持跳转页码</strong><p>在题目、训练、排名、消息、讨论等分页器中显示“跳转到第几页”输入框。</p></div>
        <el-switch v-model="config.otherPagerJump" :disabled="!ojOrigin" active-text="启用" inactive-text="关闭" aria-label="启用其他页面分页跳转"></el-switch>
      </div>
      <div class="repair-row">
        <div><strong>默认显示标签</strong><p>开启后，题目列表、题目详情及训练题目列表默认展开标签。</p></div>
        <el-switch v-model="config.defaultShowTags" :disabled="!ojOrigin" active-text="启用" inactive-text="关闭" aria-label="默认显示训练和题目标签"></el-switch>
      </div>
    </el-card>
    <p v-if="errorMessage" class="error-message"><i class="el-icon-warning-outline"></i> {{ errorMessage }}</p>
  </section>
</template>

<script>
import { getPageRepairConfig, savePageRepairConfig } from '@/common/pageRepair'

export default {
  name: 'PageRepairSettings',
  props: { ojOrigin: { type: String, default: '' } },
  data() {
    return { config: getPageRepairConfig(this.ojOrigin), errorMessage: '' }
  },
  watch: {
    ojOrigin() {
      this.config = getPageRepairConfig(this.ojOrigin)
      this.errorMessage = ''
    },
    config: {
      deep: true,
      handler(config) {
        this.errorMessage = ''
        if (!this.ojOrigin) return
        try { savePageRepairConfig(this.ojOrigin, config) } catch (error) { this.errorMessage = error.message || '页面修复配置保存失败' }
      }
    }
  }
}
</script>

<style scoped>
.page-repair-settings { color: #344256; }
.settings-intro { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.settings-intro h2 { margin: 0 0 5px; font-size: 17px; }
.settings-intro p, .repair-row p { margin: 0; color: #8491a1; font-size: 12px; line-height: 1.6; }
.repair-card { margin-bottom: 14px; border-color: #e8edf3; border-radius: 10px; }
.card-heading { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.card-heading strong, .repair-row strong { color: #344256; font-size: 13px; }
.card-heading span, .repair-row small { color: #8b97a6; font-size: 11px; }
.repair-row { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 5px 0; }
.repair-row p { margin-top: 5px; }
.repair-row small { display: inline-block; margin-top: 6px; padding: 2px 7px; border-radius: 9px; background: #fef0f0; color: #e06a6a; }
.error-message { margin: 10px 0; color: #e45656; font-size: 12px; }
@media (max-width: 620px) { .settings-intro { align-items: flex-start; } .repair-row { align-items: flex-start; } .card-heading { align-items: flex-start; flex-direction: column; } }
</style>
