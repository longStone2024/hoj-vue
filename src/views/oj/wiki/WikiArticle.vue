<template>
  <div class="oiwiki-page">
    <el-card shadow="never" v-loading="loading">
      <el-alert v-if="!isAuthenticated" :title="$t('m.Please_login_first')" type="info" :closable="false" />
      <el-alert v-else-if="loadFailed" :title="$t('m.Error')" type="error" :closable="false" />
      <div v-if="isAuthenticated" class="article-nav">
        <el-button size="mini" icon="el-icon-back" @click="$router.push('/oiwiki')">{{ $t('m.Wiki_Back') }}</el-button>
        <span class="neighbor-links">
          <el-button v-if="previous" type="text" @click="openArticle(previous)">‹ {{ previous.title }}</el-button>
          <el-button v-if="next" type="text" @click="openArticle(next)">{{ next.title }} ›</el-button>
        </span>
      </div>
      <template v-if="article">
        <div id="wiki-article-content" class="wiki-article-layout">
          <div class="wiki-article-main">
            <h1 class="article-title">{{ article.title }}</h1>
            <div class="article-category">{{ article.stage || article.chapter }}</div>
            <div class="markdown-wrap"><Markdown :content="body" :is-avoid-xss="true" /></div>
            <section v-if="questions.length" class="examples">
              <h2><i class="el-icon-collection-tag"></i> {{ $t('m.Wiki_Examples') }}</h2>
              <vxe-table
                :data="questions"
                border="inner"
                auto-resize
                :row-config="{ isHover: true }"
                highlight-hover-row
                @row-click="openProblem"
                @cell-click="openProblem"
              >
                <vxe-table-column v-if="isAuthenticated" :title="$t('m.Status')" width="70" align="center">
                  <template v-slot="{ row }">
                    <el-tooltip :content="statusInfo(row.myStatus).name" placement="top">
                      <span class="problem-status" :style="{ color: statusInfo(row.myStatus).rgb }">{{ statusInfo(row.myStatus).short }}</span>
                    </el-tooltip>
                  </template>
                </vxe-table-column>
                <vxe-table-column field="problemId" :title="$t('m.Problem_ID')" min-width="130" />
                <vxe-table-column field="title" :title="$t('m.Title')" min-width="240">
                  <template v-slot="{ row }"><span class="example-title">{{ row.title }}</span></template>
                </vxe-table-column>
                <vxe-table-column field="difficulty" :title="$t('m.Level')" min-width="120">
                  <template slot-scope="{ row }">{{ difficultyLabel(row.difficulty) }}</template>
                </vxe-table-column>
              </vxe-table>
            </section>
          </div>
          <DiscussionOutline
            :source="body"
            content-selector="#wiki-article-content"
            id-prefix="wiki-outline"
          />
        </div>
      </template>
      <el-empty v-else-if="!loading && isAuthenticated" :description="$t('m.No_Data')" />
    </el-card>
  </div>
</template>
<script>
import api from '@/common/api'
import Markdown from '@/components/oj/common/Markdown'
import DiscussionOutline from '@/components/oj/common/DiscussionOutline.vue'
import { getWikiArticles, getWikiArticleId, getWikiArticleHref, isOiwikiEnabled, clearWikiInitialization } from '@/common/wiki'
import { mapActions, mapGetters } from 'vuex'
import { JUDGE_STATUS } from '@/common/constants'
import { rewriteRelativeMarkdownImageUrls } from '@/common/ojMarkdown'

function responseData(response) { return response && response.data ? response.data.data : null }
function listData(response) {
  const data = responseData(response)
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.list)) return data.list
  if (data && Array.isArray(data.records)) return data.records
  return []
}
export default {
  name: 'WikiArticle',
  components: { Markdown, DiscussionOutline },
  data() { return { loading: false, loadFailed: false, articles: [], article: null, body: '', questions: [] } },
  computed: {
    ...mapGetters(['isAuthenticated']),
    articleIndex() { return this.articles.findIndex(item => (item.routeKey || item.id) === this.routeArticleId) },
    previous() { return this.articleIndex > 0 ? this.articles[this.articleIndex - 1] : null },
    next() { return this.articleIndex >= 0 && this.articleIndex < this.articles.length - 1 ? this.articles[this.articleIndex + 1] : null },
    routeArticleId() { return `${this.$route.params.stage}/${this.$route.params.articleId}` }
  },
  created() { if (this.isAuthenticated) this.loadArticle() },
  watch: {
    '$route.params'() { if (this.isAuthenticated) this.loadArticle() },
    isAuthenticated(authenticated) {
      if (authenticated) this.loadArticle(true)
      else {
        clearWikiInitialization()
        this.articles = []
        this.article = null
        this.body = ''
        this.questions = []
      }
    }
  },
  methods: {
    ...mapActions(['changeDomTitle']),
    openArticle(article) { this.$router.push(getWikiArticleHref(article)) },
    difficultyLabel(value) { return value == null || value === '' ? this.$t('m.No_Data') : String(value) },
    statusInfo(status) { return JUDGE_STATUS[status] || JUDGE_STATUS['-10'] },
    openProblem({ row }) {
      if (row && row.problemId) this.$router.push(`/problem/${encodeURIComponent(row.problemId)}`)
    },
    loadArticle(force = false) {
      if (!isOiwikiEnabled() || !this.isAuthenticated) return
      this.loading = true
      this.loadFailed = false
      this.body = ''
      this.questions = []
      getWikiArticles(force).then((articles) => {
        if (!isOiwikiEnabled() || !this.isAuthenticated || !articles) return
        this.articles = articles
        this.article = articles.find(item => (item.routeKey || item.id) === this.routeArticleId) || null
        if (!this.article) return
        this.changeDomTitle({ title: this.article.title })
        const problemIds = Array.from(new Set(this.article.problems.map(problem => typeof problem === 'string' ? problem : (problem.pid || problem.problemId || problem.id)).filter(Boolean).map(String)))
        const requests = [
          api.getWikiBody(getWikiArticleId(this.article)),
          problemIds.length ? api.getWikiQuestions(problemIds).catch(() => null) : Promise.resolve(null)
        ]
        return Promise.all(requests).then(([bodyResponse, questionResponse]) => {
          if (!isOiwikiEnabled() || !this.isAuthenticated) return
          const bodyData = responseData(bodyResponse) || {}
          this.body = rewriteRelativeMarkdownImageUrls(bodyData.body || '')
          this.questions = listData(questionResponse).map((problem, index) => {
            const numericRawPid = [problem.pid, problem.id, problem.problemNumericId]
              .find(value => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)))
            const displayId = problem.problemId || problem.displayId || problem.code ||
              [problem.pid, problem.id].find(value => typeof value === 'string' && !Number.isFinite(Number(value))) || problemIds[index]
            return Object.assign({}, problem, {
              pid: numericRawPid === undefined ? null : Number(numericRawPid),
              problemId: String(displayId || ''),
              myStatus: -10
            })
          })
          const statusPids = this.questions.map(problem => problem.pid).filter(pid => Number.isFinite(pid))
          if (statusPids.length) {
            api.getUserProblemStatus(statusPids, false).then(statusResponse => {
              if (!this.isAuthenticated) return
              const statusMap = responseData(statusResponse) || {}
              this.questions = this.questions.map(problem => {
                const status = statusMap[problem.pid] && statusMap[problem.pid].status
                return Object.assign({}, problem, { myStatus: status == null ? -10 : status })
              })
            }).catch(() => {})
          }
        })
      }).catch(() => { this.article = null; this.loadFailed = true }).finally(() => { this.loading = false })
    }
  }
}
</script>
<style scoped>
.oiwiki-page { max-width: 1180px; margin: 20px auto; padding: 0 14px; }
.wiki-article-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; align-items: start; }
.wiki-article-main { min-width: 0; }
.article-nav { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.neighbor-links { display: flex; gap: 12px; }
.article-title { text-align: center; margin: 24px 0 8px; color: #303133; }
.article-category { text-align: center; color: #909399; font-size: 13px; margin-bottom: 20px; }
.markdown-wrap { padding: 10px 6px 20px; }
.examples { border-top: 1px solid #ebeef5; margin-top: 20px; padding-top: 12px; }
.examples h2 { font-size: 18px; margin: 8px 0 16px; }
.examples h2 i { color: #409eff; }
.examples .vxe-body--row { cursor: pointer; }
.example-title { color: #409eff; }
@media (max-width: 767px) {
  .wiki-article-layout { grid-template-columns: minmax(0, 1fr); }
}
</style>
