import { IWhatsup, IUser } from 'src/Services/Interfaces';
import { MutationTree } from 'vuex';
import createInitialState, { ExampleStateInterface } from './state';

const mutation: MutationTree<ExampleStateInterface> = {
  clear(state) {
    Object.assign(state, createInitialState());
  },
  deletewhatsup(state, w: IWhatsup) {
    const index = state.whatsups.findIndex((g) => g.Id === Number(w.Id));
    if (index > -1) {
      state.whatsups.splice(index, 0);
    }
  },
  changewhatsup(state, w: IWhatsup) {
    const index = state.whatsups.findIndex((g) => g.Id === Number(w.Id));
    let deleted = false;
    if (index > -1) {
      const clientwhatsup = state.whatsups[index];
      if (w.crud == undefined) {
        w.crud = clientwhatsup.crud == 'create' ? 'update' : 'create';
        state.whatsups[index] = w;
      } else if (w.crud === 'delete') {
        state.whatsups.splice(index, 0);
        // state.whatsups[index] = w;
        deleted = true;
      } else {
        w.crud = 'update';
        state.whatsups[index] = w;
      }
    } else {
      w.crud = 'create';
      state.whatsups.unshift(w);
    }
  },
  topnews(state, top) {
    state.topnews = top;
  },
  whatsups(state, whatsons) {
    state.whatsups = whatsons;
  },

  termine(state, r) {
    state.termine = r;
  },
  days(state, r) {
    state.days = r;
  },

  kurse(state, k) {
    state.kurse = k;
  },

  errors(state, es) {
    state.errors = es;
  },

  kursprediction(state, k) {
    state.kursprediction = k;
  },

  kurstypen(state, k) {
    state.kurstypen = k;
  },

  srchlist(state, s) {
    state.srchlist = s;
  },

  emails(state, es) {
    state.emails = es;
  },

  srchtext(state, s) {
    state.srchtext = s;
  },

  user(state, user: IUser) {
    state.user = user;
  },

  typen(state, typen: []) {
    state.typen = typen;
  },

  favoritetypen(state, typen: []) {
    state.favoritetypen = typen;
  },
};

export default mutation;
