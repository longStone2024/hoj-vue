<template>
  <div class="oiwiki-page">
    <el-card shadow="never">
      <div slot="header" class="page-heading"><i class="el-icon-reading"></i> {{ $t('m.Feature_AlgorithmLearning') }}</div>
      <div v-loading="loading" class="wiki-list-content">
        <el-alert v-if="!isAuthenticated" :title="$t('m.Please_login_first')" type="info" :closable="false" />
        <el-alert v-else-if="loadFailed" :title="$t('m.Error')" type="error" :closable="false" />
        <el-empty v-else-if="!loading && !articles.length" :description="$t('m.No_Data')" />
        <template v-else-if="articles.length">
          <div class="wiki-tools">
            <el-input
              v-model="searchKeyword"
              class="wiki-search"
              prefix-icon="el-icon-search"
              clearable
              :disabled="loading"
              :placeholder="$t('m.Wiki_SearchPlaceholder')"
            />
            <i v-if="searchLoading" class="el-icon-loading search-loading" aria-label="Searching"></i>
          </div>
          <el-tabs v-model="activeCategory" @tab-click="onCategoryChange">
            <el-tab-pane
              v-for="category in categories"
              :key="category.name"
              :label="category.label"
              :name="category.name"
            >
              <vxe-table
                :data="pagedArticles(category.name)"
                border="inner"
                auto-resize
                highlight-hover-row
                :row-config="{ isHover: true }"
                @cell-click="openArticle"
                @row-click="openArticle"
              >
                <vxe-table-column field="id" :title="$t('m.Number')" min-width="280">
                  <template v-slot="{ row }"><span class="article-title-link">{{ row.id }}</span></template>
                </vxe-table-column>
                <vxe-table-column field="title" :title="$t('m.Title')" min-width="280">
                  <template v-slot="{ row }"><span class="article-title-link">{{ row.title }}</span></template>
                </vxe-table-column>
                <vxe-table-column field="chapter" :title="$t('m.Wiki_Chapter')" min-width="140" />
                <vxe-table-column field="problems" :title="$t('m.Wiki_Examples')" min-width="120">
                  <template v-slot="{ row }">{{ row.problems.length }}</template>
                </vxe-table-column>
              </vxe-table>
            </el-tab-pane>
          </el-tabs>
          <el-empty v-if="!loading && !filteredArticles(activeCategory).length" :description="$t('m.No_Data')" />
          <el-pagination
            v-if="filteredArticles(activeCategory).length"
            class="wiki-pagination"
            background
            layout="prev, pager, next, total"
            :current-page="currentPage"
            :page-size="pageSize"
            :total="filteredArticles(activeCategory).length"
            @current-change="onPageChange"
          />
        </template>
      </div>
    </el-card>
  </div>
</template>
<script>
import api from '@/common/api'
import { getWikiArticles, isOiwikiEnabled, clearWikiInitialization } from '@/common/wiki'
import { mapActions, mapGetters } from 'vuex'

const ALL_CATEGORY = '__all__'

export default {
  name: 'WikiList',
  data() {
    return {
      loading: false,
      loadFailed: false,
      articles: [],
      bodyMatchedIds: [],
      searchLoading: false,
      searchTimer: null,
      searchRequestSequence: 0,
      activeCategory: ALL_CATEGORY,
      searchKeyword: '',
      currentPage: 1,
      pageSize: 20,
      loadGeneration: 0
    }
  },
  computed: {
    ...mapGetters(['isAuthenticated']),
    categories() {
      const stages = Array.from(new Set(this.articles.map(article => article.stage || article.chapter).filter(Boolean)))
      return [{ name: ALL_CATEGORY, label: this.$t('m.Wiki_All') }]
        .concat(stages.map(stage => ({ name: stage, label: stage })))
    }
  },
  created() {
    if (this.isAuthenticated) this.loadArticles()
  },
  watch: {
    isAuthenticated(authenticated) {
      if (authenticated) this.loadArticles(true)
      else {
        this.loadGeneration += 1
        clearWikiInitialization()
        this.searchRequestSequence += 1
        clearTimeout(this.searchTimer)
        this.searchTimer = null
        this.articles = []
        this.bodyMatchedIds = []
        this.searchLoading = false
        this.loading = false
        this.activeCategory = ALL_CATEGORY
        this.searchKeyword = ''
      }
    },
    searchKeyword() {
      this.currentPage = 1
      this.scheduleBodySearch()
    },
    activeCategory() { this.currentPage = 1 }
  },
  beforeDestroy() {
    this.searchRequestSequence += 1
    clearTimeout(this.searchTimer)
  },
  methods: {
    ...mapActions(['changeDomTitle']),
    openArticle(event) {
      const row = event && event.row ? event.row : event
      console.log(row)
      if (row && row.id) this.$router.push(`/oiwiki/${row.id}`)
    },
    onCategoryChange() { this.currentPage = 1 },
    onPageChange(page) { this.currentPage = page },
    filteredArticles(category) {
      const source = category === ALL_CATEGORY
        ? this.articles
        : this.articles.filter(article => (article.stage || article.chapter) === category)
      const keyword = this.searchKeyword.trim().toLocaleLowerCase()
      if (!keyword) return source
      return source.filter(article => {
        const titleMatches = String(article.title || '').toLocaleLowerCase().includes(keyword)
        return titleMatches || this.bodyMatchedIds.includes(article.id)
      })
    },
    pagedArticles(category) {
      const start = (this.currentPage - 1) * this.pageSize
      return this.filteredArticles(category).slice(start, start + this.pageSize)
    },
    loadArticles(force = false) {
      if (!this.isAuthenticated) return
      const generation = ++this.loadGeneration
      this.loading = true
      this.loadFailed = false
      clearTimeout(this.searchTimer)
      this.searchTimer = null
      this.searchRequestSequence += 1
      this.searchLoading = false
      this.articles = []
      this.bodyMatchedIds = []
      this.searchKeyword = ''
      this.currentPage = 1
      getWikiArticles(force).then(articles => {
        if (!articles || !this.isAuthenticated || generation !== this.loadGeneration) return
        this.articles = articles
        this.activeCategory = ALL_CATEGORY
        this.changeDomTitle({ title: this.$t('m.Feature_AlgorithmLearning') })
      }).catch(() => {
        if (generation === this.loadGeneration) {
          this.articles = []
          this.loadFailed = true
        }
      }).finally(() => {
        if (generation === this.loadGeneration) this.loading = false
      })
    },
    scheduleBodySearch() {
      clearTimeout(this.searchTimer)
      this.searchTimer = null
      const sequence = ++this.searchRequestSequence
      const query = this.searchKeyword.trim()
      this.bodyMatchedIds = []
      this.searchLoading = false
      if (!query || !this.isAuthenticated || !isOiwikiEnabled()) return
      this.searchTimer = setTimeout(() => {
        if (sequence !== this.searchRequestSequence) return
        this.searchLoading = true
        api.getWikiSearch(query).then(response => {
          if (sequence !== this.searchRequestSequence || query !== this.searchKeyword.trim()) return
          const data = response && response.data ? response.data.data : null
          this.bodyMatchedIds = data && typeof data === 'object' && !Array.isArray(data)
            ? Object.keys(data)
            : []
        }).catch(() => {
          if (sequence === this.searchRequestSequence) this.bodyMatchedIds = []
        }).finally(() => {
          if (sequence === this.searchRequestSequence) this.searchLoading = false
        })
      }, 300)
    }
  }
}
</script>
<style scoped>
.oiwiki-page { max-width: 1180px; margin: 20px auto; padding: 0 14px; }
.page-heading { font-size: 19px; font-weight: 600; }
.page-heading i { color: #409eff; margin-right: 6px; }
.wiki-list-content { min-height: 120px; }
.wiki-tools { display: flex; align-items: center; gap: 12px; max-width: 650px; margin-bottom: 12px; }
.wiki-search { max-width: 520px; }
.search-loading { color: #409eff; font-size: 18px; }
.oiwiki-page .vxe-body--row { cursor: pointer; }
.article-title-link { color: #409eff; }
.wiki-pagination { margin: 18px 0 4px; text-align: right; }
</style>
