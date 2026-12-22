<template>
  <el-row class="flex-container">
    <div id="main" class="problem-favorites">
      <el-card shadow>
        <div slot="header" class="favorites-header">
          <span class="panel-title">{{ $t('m.NavBar_Favorites') }}</span>
          <el-button
            size="small"
            type="primary"
            icon="el-icon-refresh"
            round
            :loading="loading"
            @click="loadFavorites"
          >{{ $t('m.Refresh') }}</el-button>
        </div>
        <vxe-table
          ref="favoritesTable"
          :data="favorites"
          :loading="loading"
          stripe
          border="inner"
          highlight-hover-row
          auto-resize
        >
          <vxe-table-column field="problemId" :title="$t('m.Problem_ID')" min-width="125" />
          <vxe-table-column field="title" :title="$t('m.Problem')" min-width="180" show-overflow>
            <template v-slot="{ row }">
              <a class="title-a" @click="goProblem(row.problemId)">{{ row.title }}</a>
            </template>
          </vxe-table-column>
          <vxe-table-column field="difficulty" :title="$t('m.Level')" min-width="100">
            <template v-slot="{ row }">
              <span class="el-tag el-tag--small" :style="getLevelColor(row.difficulty)">
                {{ getLevelName(row.difficulty) }}
              </span>
            </template>
          </vxe-table-column>
          <vxe-table-column field="solveStatus" :title="$t('m.Status')" min-width="100">
            <template v-slot="{ row }">
              <span v-if="row.solveStatus === true || String(row.solveStatus).toLowerCase() === 'ac'" class="solved-status">
                {{ $t('m.Accepted') }}
              </span>
              <span v-else>{{ statusName(row.solveStatus) }}</span>
            </template>
          </vxe-table-column>
          <vxe-table-column field="tags" :title="$t('m.Tags')" min-width="180">
            <template v-slot="{ row }">
              <el-tag
                v-for="(tag, index) in normalizeTags(row.tags)"
                :key="tag.id || tag.name || index"
                size="small"
                effect="dark"
                :color="tag.color || '#409eff'"
                class="favorite-tag"
              >{{ tag.name || tag }}</el-tag>
              <span v-if="!row.tags || !row.tags.length">-</span>
            </template>
          </vxe-table-column>
          <vxe-table-column :title="$t('m.Option')" width="130" fixed="right">
            <template v-slot="{ row }">
              <el-button
                size="mini"
                type="danger"
                plain
                :loading="row.removing"
                @click="removeFavorite(row)"
              >{{ $t('m.Remove_Favorite') }}</el-button>
            </template>
          </vxe-table-column>
          <template v-slot:empty>
            <span>{{ $t('m.No_Favorites') }}</span>
          </template>
        </vxe-table>
      </el-card>
      <Pagination
        :total="total"
        :page-size="limit"
        :current.sync="currentPage"
        :layout="'prev, pager, next'"
        @on-change="changePage"
      />
    </div>
  </el-row>
</template>

<script>
import { mapGetters } from 'vuex';
import api from '@/common/api';
import myMessage from '@/common/message';
import utils from '@/common/utils';
import { JUDGE_STATUS } from '@/common/constants';
import Pagination from '@/components/oj/common/Pagination';

export default {
  name: 'ProblemFavorites',
  components: { Pagination },
  data() {
    return {
      favorites: [],
      loading: false,
      limit: 20,
      currentPage: 1,
      total: 0,
    };
  },
  computed: {
    ...mapGetters(['isAuthenticated']),
  },
  created() {
    this.currentPage = Math.max(1, parseInt(this.$route.query.currentPage, 10) || 1);
    if (this.isAuthenticated) this.loadFavorites();
  },
  methods: {
    loadFavorites() {
      if (!this.isAuthenticated) {
        this.favorites = [];
        this.total = 0;
        myMessage.error(this.$i18n.t('m.Please_login_first'));
        return;
      }
      this.loading = true;
      api.getProblemFavorites(this.limit, this.currentPage).then((response) => {
        const data = response.data && response.data.data ? response.data.data : {};
        this.favorites = Array.isArray(data.records) ? data.records.map((record) => ({ ...record, removing: false })) : [];
        this.total = Number(data.total) || 0;
        this.currentPage = Number(data.currentPage || data.current) || this.currentPage;
        this.loading = false;
      }).catch(() => {
        this.loading = false;
        myMessage.error(this.$i18n.t('m.Update_Failed'));
      });
    },
    changePage(page) {
      this.currentPage = page;
      this.$router.replace({ path: '/favorate', query: { currentPage: page } }).catch(() => {});
      this.loadFavorites();
    },
    goProblem(problemId) {
      this.$router.push({ name: 'ProblemDetails', params: { problemID: problemId } });
    },
    removeFavorite(row) {
      if (row.removing || !row.pid) return;
      this.$set(row, 'removing', true);
      api.removeProblemFavorite(row.pid).then(() => {
        this.favorites = this.favorites.filter((favorite) => favorite.pid !== row.pid);
        this.total = Math.max(0, this.total - 1);
        myMessage.success(this.$i18n.t('m.Favorite_Removed'));
      }).catch(() => {
        this.$set(row, 'removing', false);
        myMessage.error(this.$i18n.t('m.Update_Failed'));
      });
    },
    getLevelColor(difficulty) {
      return utils.getLevelColor(difficulty);
    },
    getLevelName(difficulty) {
      return utils.getLevelName(difficulty);
    },
    normalizeTags(tags) {
      if (Array.isArray(tags)) return tags;
      return typeof tags === 'string' && tags ? tags.split(',').map((name) => ({ name })) : [];
    },
    statusName(status) {
      if (status === undefined || status === null || status === '') return '-';
      const entry = JUDGE_STATUS[status] || JUDGE_STATUS[String(status)];
      return entry ? entry.name : String(status);
    },
  },
};
</script>

<style scoped>
.problem-favorites {
  width: 100%;
}
.favorites-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.favorite-tag {
  margin: 2px 5px 2px 0;
  color: #fff;
}
.solved-status {
  color: #19a15f;
  font-weight: 600;
}
</style>
