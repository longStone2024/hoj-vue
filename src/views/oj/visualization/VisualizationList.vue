<template>
  <section class="visualization-page">
    <el-card shadow="never" class="visualization-list-card">
      <div slot="header" class="visualization-page-header">
        <div class="visualization-page-title">
          <span class="panel-title home-title"><i class="el-icon-view"></i> {{ $t('m.Feature_AlgorithmVisualization') }}</span>
        </div>
        <div class="visualization-role-badges">
          <el-tag v-if="isTeacher" size="mini" type="success">{{ $t('m.Visualization_TeacherMode') }}</el-tag>
          <el-tag v-if="isRoot" size="mini" type="warning">{{ $t('m.Visualization_RootMode') }}</el-tag>
        </div>
      </div>

      <div v-loading="loading" class="visualization-list-content">
        <el-alert
          v-if="loadFailed"
          :title="$t('m.Visualization_LoadFailed')"
          type="error"
          :closable="false"
          show-icon
        ></el-alert>
        <template v-else-if="!loading">
          <div class="visualization-tools">
            <el-input
              v-model.trim="searchKeyword"
              clearable
              prefix-icon="el-icon-search"
              :placeholder="$t('m.Visualization_SearchPlaceholder')"
            ></el-input>
          </div>
          <el-tabs v-model="activeCategory" class="visualization-category-tabs">
            <el-tab-pane
              v-for="category in categoriesWithAll"
              :key="category.key"
              :name="category.key"
              :label="category.name"
            >
              <el-empty
                v-if="!filteredItems(category.key).length"
                :description="searchKeyword ? $t('m.Visualization_NoResults') : $t('m.Visualization_Empty')"
                :image-size="96"
              ></el-empty>
              <el-row v-else :gutter="16" class="visualization-item-grid">
                <el-col
                  v-for="item in filteredItems(category.key)"
                  :key="item.id"
                  :xs="24"
                  :sm="12"
                  :lg="8"
                  class="visualization-item-column"
                >
                  <el-card
                    shadow="hover"
                    class="visualization-item-card"
                    @click.native="openItem(item)"
                  >
                    <div class="visualization-item-heading">
                      <h3>{{ item.title }}</h3>
                      <i class="el-icon-arrow-right"></i>
                    </div>
                    <p v-if="item.english" class="visualization-item-english">{{ item.english }}</p>
                    <p v-if="item.summary" class="visualization-item-summary">{{ item.summary }}</p>
                    <div class="visualization-item-tags">
                      <el-tag v-if="categoryName(item.categoryId)" size="mini" effect="plain">{{ categoryName(item.categoryId) }}</el-tag>
                      <el-tag v-if="item.topic" size="mini" type="info" effect="plain">{{ item.topic }}</el-tag>
                      <el-tag v-if="item.state" size="mini" :type="item.state === 'PUBLISHED' ? 'success' : 'info'" effect="plain">
                        {{ item.state === 'PUBLISHED' ? $t('m.Visualization_Published') : $t('m.Visualization_Draft') }}
                      </el-tag>
                      <el-tag v-if="item.difficulty !== null && item.difficulty !== undefined" size="mini" type="warning" effect="plain">
                        {{ $t('m.Visualization_Difficulty') }} {{ item.difficulty }}
                      </el-tag>
                      <el-tag v-if="Number(item.favorite) === 1" size="mini" type="danger" effect="plain"><i class="el-icon-star-on"></i> {{ $t('m.Visualization_Favorite') }}</el-tag>
                      <el-tag v-if="Number(item.done) === 1" size="mini" type="success" effect="plain"><i class="el-icon-check"></i> {{ $t('m.Visualization_Done') }}</el-tag>
                    </div>
                    <div class="visualization-item-footer">
                      <span v-if="item.updatedAt"><i class="el-icon-time"></i> {{ item.updatedAt }}</span>
                      <span v-if="item.secondsRequired"><i class="el-icon-alarm-clock"></i> {{ item.secondsRequired }}s</span>
                    </div>
                  </el-card>
                </el-col>
              </el-row>
            </el-tab-pane>
          </el-tabs>
        </template>
      </div>
    </el-card>
  </section>
</template>

<script>
import api from '@/common/api'
import { getVisualizationPayload } from '@/common/visualization'
import { mapActions } from 'vuex'

const ALL_CATEGORY = '__all__'

export default {
  name: 'VisualizationList',
  data() {
    return {
      loading: false,
      loadFailed: false,
      isTeacher: false,
      isRoot: false,
      categories: [],
      items: [],
      activeCategory: ALL_CATEGORY,
      searchKeyword: ''
    }
  },
  computed: {
    categoriesWithAll() {
      return [{ key: ALL_CATEGORY, name: this.$t('m.Visualization_AllCategories') }].concat(
        this.categories.map(category => ({ key: String(category.id), name: category.name }))
      )
    }
  },
  created() {
    this.changeDomTitle({ title: this.$t('m.Feature_AlgorithmVisualization') })
    this.loadVisualizations()
  },
  methods: {
    ...mapActions(['changeDomTitle']),
    async loadVisualizations() {
      this.loading = true
      this.loadFailed = false
      try {
        const payload = getVisualizationPayload(await api.getVisualizationList()) || {}
        this.isTeacher = payload.teacher === true
        this.isRoot = payload.root === true
        this.categories = (Array.isArray(payload.categories) ? payload.categories : [])
          .slice()
          .sort((a, b) => Number(a.sortNo || 0) - Number(b.sortNo || 0))
        this.items = (Array.isArray(payload.items) ? payload.items : [])
          .slice()
          .sort((a, b) => Number(a.sortNo || 0) - Number(b.sortNo || 0))
      } catch (error) {
        this.loadFailed = true
      } finally {
        this.loading = false
      }
    },
    categoryName(categoryId) {
      const category = this.categories.find(item => String(item.id) === String(categoryId))
      return category ? category.name : ''
    },
    filteredItems(categoryKey) {
      const keyword = this.searchKeyword.toLocaleLowerCase()
      return this.items.filter((item) => {
        const matchesCategory = categoryKey === ALL_CATEGORY || String(item.categoryId) === categoryKey
        const searchable = [item.title, item.english, item.summary, item.topic, this.categoryName(item.categoryId)]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase()
        return matchesCategory && (!keyword || searchable.includes(keyword))
      })
    },
    openItem(item) {
      if (!item || item.id === null || item.id === undefined) return
      this.$router.push({ name: 'VisualizationDetail', params: { id: String(item.id) } })
    }
  }
}
</script>

<style scoped>
.visualization-page { padding: 12px; color: var(--hoj-text, #303133); }
.visualization-list-card { overflow: hidden; }
.visualization-page-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.visualization-page-title { min-width: 0; }
.visualization-page-title i { margin-right: 5px; color: var(--hoj-accent, #409eff); }
.visualization-role-badges { display: flex; flex-wrap: wrap; gap: 6px; }
.visualization-list-content { min-height: 200px; }
.visualization-tools { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.visualization-category-tabs { min-width: 0; }
.visualization-item-grid { row-gap: 16px; }
.visualization-item-column { display: flex; }
.visualization-item-card { display: flex; flex: 1 1 auto; flex-direction: column; min-width: 0; cursor: pointer; transition: transform .16s ease, box-shadow .16s ease; }
.visualization-item-card:hover { transform: translateY(-2px); }
.visualization-item-card ::v-deep .el-card__body { display: flex; flex: 1 1 auto; flex-direction: column; min-width: 0; }
.visualization-item-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.visualization-item-heading h3 { margin: 0; color: var(--hoj-text, #303133); font-size: 16px; line-height: 1.5; overflow-wrap: anywhere; }
.visualization-item-heading > i { flex: 0 0 auto; color: var(--hoj-text-secondary, #8492a6); }
.visualization-item-english { margin: 4px 0 0; color: var(--hoj-text-secondary, #8492a6); font-size: 12px; }
.visualization-item-summary { min-height: 42px; margin: 10px 0; color: var(--hoj-text-secondary, #606f80); line-height: 1.5; }
.visualization-item-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto; }
.visualization-item-footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin-top: 14px; color: var(--hoj-text-secondary, #8492a6); font-size: 11px; }
.visualization-item-footer i { margin-right: 3px; }
@media (max-width: 767px) {
  .visualization-page { padding: 8px; }
  .visualization-page-header { align-items: flex-start; flex-direction: column; }
}
</style>
