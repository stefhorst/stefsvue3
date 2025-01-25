import { GetterTree } from 'vuex';

import { ExampleStateInterface, StateInterface } from './state';

const getters: GetterTree<ExampleStateInterface, StateInterface> = {
  array: (state) => state.array,
  columns: (state) => state.array,
  srchlist: (state) => state.srchlist,
  whatsups: (state) => state.whatsups,
  topnews: (state) => state.topnews,
  termine: (state) => state.termine,
  //days: (state) => () => { state.days },
  days: (state) => state.days,
  kurse: (state) => state.kurse,
  kursprediction: (state) => state.kursprediction,
  kurstypen: (state) => state.kurstypen,
  srchtext: (state) => state.srchtext,

  typen: (state) => state.typen,
  emails: (state) => state.emails,
  user: (state) => state.user,
  errors: (state) => state.errors,
};

export default getters;
