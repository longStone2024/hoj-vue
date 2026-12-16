const localStorage = window.localStorage

export default {
  name: 'storage',

  /**
   * save value(Object) to key
   * @param {string} key 键
   * @param {Object} value 值
   */
  set (key, value) {
    localStorage.setItem(key, JSON.stringify(value))
  },

  /**
   * get value(Object) by key
   * @param {string} key 键
   * @return {Object}
   */
  get (key) {
    return JSON.parse(localStorage.getItem(key)) || null
  },

  /**
   * remove key from localStorage
   * @param {string} key 键
   */
  remove (key) {
    localStorage.removeItem(key)
  },
  /**
   * clear all
   */
  clear () {
    // Keep OJ selection, OJ list, and per-OJ difficulty preferences when an
    // account logs out. They are local application preferences, not auth state.
    const ojSelection = localStorage.getItem('hoj:selectedOj')
    const ojList = localStorage.getItem('hoj:ojList')
    const difficultyConfigs = Object.keys(localStorage)
      .filter(key => key.startsWith('hoj:difficulty-config:'))
      .map(key => [key, localStorage.getItem(key)])
    localStorage.clear()
    if (ojSelection) localStorage.setItem('hoj:selectedOj', ojSelection)
    if (ojList) localStorage.setItem('hoj:ojList', ojList)
    difficultyConfigs.forEach(([key, value]) => {
      if (value !== null) localStorage.setItem(key, value)
    })
  },
}
