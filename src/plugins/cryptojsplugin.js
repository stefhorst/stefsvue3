

import { cryptojs}  from 'node_modules/crypto-js/crypto-js.js'

export default ({ Vue }) => {

  Vue.prototype.$cryptojs = cryptojs; // then use as this.$crypto
}
