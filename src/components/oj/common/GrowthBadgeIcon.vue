<template>
  <svg
    class="growth-badge-icon"
    :class="{ compact: compact }"
    viewBox="0 0 80 88"
    aria-hidden="true"
    focusable="false"
  >
    <g :fill="color" class="medal-base">
      <path d="M23 51L12 84l15-6 8 9 7-29M57 51l11 33-15-6-8 9-7-29"></path>
      <path d="M22 58l-6 20 5-2 5-17M58 58l6 20-5-2-5-17" fill="#fff" opacity=".52"></path>
      <path d="M40 2l20 5 14 15 2 21-9 18-18 10H31L13 61 4 43l2-21L20 7z" stroke="#fff" stroke-width="2"></path>
      <circle cx="40" cy="36" r="30" fill="none" stroke="#fff" stroke-width="1.5" stroke-opacity=".74"></circle>
      <path d="M40 9l17 4 12 13 2 17-8 15-15 8H32l-15-8-8-15 2-17 12-13z" fill="#fff" opacity=".08"></path>
    </g>
    <g fill="none" stroke="#fff" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
      <path v-if="code === 'FIRST'" d="M40 51V37Q25 38 24 24Q39 23 40 37Q40 20 56 19Q57 36 40 37M31 51h18"></path>
      <path v-else-if="code === 'TEN'" d="M30 53V19M31 22Q37 17 44 21T55 21L52 30l3 8q-6 4-13 0t-11 0"></path>
      <path v-else-if="code === 'FIFTY'" d="M40 20a16 16 0 1 1-.1 0M49 27l-6 12-12 6 6-12z"></path>
      <path v-else-if="code === 'HUNDRED'" d="M40 18l5 11 13 2-9 9 2 12-11-6-11 6 2-12-9-9 13-2z"></path>
      <path v-else-if="code === 'FIVE_HUNDRED'" d="M20 49l14-25 8 14 6-18 13 29zM29 33l5 3 4-4M44 31l5 3 4-4"></path>
      <path v-else-if="code === 'THOUSAND'" d="M29 21h22v8q0 14-11 14T29 29zM29 25h-7q0 11 10 12M51 25h7q0 11-10 12M40 43v8m-8 1h16"></path>
      <path v-else-if="code === 'RETRY'" d="M39 18q2 8-7 14-10 9 1 18 7 5 15 0 13-8 3-24l-4 7q1-10-8-15zM40 51q-7-5 1-13 7 8 0 13"></path>
      <path v-else-if="code === 'SEVEN_DAYS'" d="M25 25h30v26H25zM25 32h30M32 21v7m16-7v7M33 41l5 5 9-10"></path>
      <path v-else-if="code === 'DAILY_FIRST'" d="M31 36a9 9 0 1 0 18 0 9 9 0 1 0-18 0M40 18v4m0 28v4M22 36h4m28 0h4M27 23l3 3m20 20 3 3M27 49l3-3m20-20 3-3"></path>
      <path v-else-if="code === 'DAILY_THIRTY'" d="M24 27l8 7 8-13 8 13 8-7-4 19H28zM30 51h20"></path>
      <path v-else-if="code === 'VIS_FIRST'" d="M23 48h34M27 43V32m9 11V20m9 23V27m9 16V16"></path>
      <path v-else-if="code === 'VIS_TEN'" d="M48 30a12 12 0 1 1-24 0 12 12 0 0 1 24 0m-3 9 12 12"></path>
      <path v-else-if="code === 'VIS_THIRTY'" d="M40 51V25Q32 19 22 22v25Q32 45 40 51Q48 45 58 47V22Q48 19 40 25"></path>
      <path v-else-if="code === 'VIS_ALL'" d="M40 16l17 10v20L40 56 23 46V26zM23 26l17 10 17-10M40 36v20"></path>
      <path v-else d="M29 24L18 36l11 12m22-24 11 12-11 12M45 19L35 53"></path>
    </g>
    <path fill="#ffe494" d="M58 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"></path>
  </svg>
</template>

<script>
const COLORS = {
  FIRST: '#079272',
  TEN: '#d18b32',
  FIFTY: '#4389c7',
  HUNDRED: '#a26bd0',
  FIVE_HUNDRED: '#d17a44',
  THOUSAND: '#c49a37',
  RETRY: '#da665b',
  SEVEN_DAYS: '#548cc4',
  DAILY_FIRST: '#e0a83e',
  DAILY_THIRTY: '#8c6fc1',
  VIS_FIRST: '#008c84',
  VIS_TEN: '#448db7',
  VIS_THIRTY: '#716fc4',
  VIS_ALL: '#499c74',
  VIS_PRACTICE: '#566fbb'
}

export default {
  name: 'GrowthBadgeIcon',
  props: {
    code: { type: String, required: true },
    compact: { type: Boolean, default: false }
  },
  computed: {
    color() {
      return COLORS[this.code] || '#6986a7'
    }
  }
}
</script>

<style scoped>
.growth-badge-icon { display: block; width: 64px; height: 70px; overflow: visible; }
.growth-badge-icon.compact { width: 26px; height: 29px; flex: 0 0 auto; }
</style>
