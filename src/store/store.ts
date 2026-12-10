/* eslint-disable no-var */

import { permission } from 'process';
import { KursTypObject } from 'src/Services/enums';
import {
  Einstellungen,
  fieldnamedefintion,
  Iappointment,
  IBaseObjectResult,
  IChatGroup,
  IDay,
  IEmail,
  IFullText,
  IInfo,
  IKurs,
  IKursPrediction,
  IMedia,
  ITopNew,
  IUser,
  IWhatsup,
  PermissionModel,
  StepModel,
} from 'src/Services/Interfaces';

import Vuex from 'vuex';

// https://codeburst.io/vuex-and-typescript-3427ba78cfa8

export default new Vuex.Store({
  // initial state

  state: {
    version: '1.1.0', // a simple property.
    emails: new Array<IEmail>(),
    felder: {},
    einstellungen: <Einstellungen>{},
    user: <IUser>{},
    favoritetypen: <string[]>[],
    typen: <string[]>[],
    srchtext: '',
    picture: <IBaseObjectResult>{},
    whatsups: new Array<IWhatsup>(),
    topnews: new Array<ITopNew>(),
    termine: new Array<Iappointment>(),
    days: new Array<IDay>(),
    kurse: new Array<IKurs>(),
    kursprediction: new Array<IKursPrediction>(),
    kurstypen: new Array<KursTypObject>(),
    medias: {},
    array: <any>[],
    columns: <any>[],
    srchlist: new Array<IFullText>(),
    chatgroups: {},
    errors: new Array<IInfo>(),
    permissions: new Array<PermissionModel>(),
    defaultvalues: null,
    stepmodels: <StepModel | null>null,
  },
  getters: {
    defaultvalues: (state) => state.defaultvalues,
    einstellungen: (state) => state.einstellungen,
    felder: (state) => state.felder,
    medias: (state) => state.medias,
    array: (state) => state.array,
    columns: (state) => state.array,
    srchlist: (state) => state.srchlist,
    whatsups: (state) => state.whatsups,
    topnews: (state) => state.topnews,
    termine: (state) => state.termine,
    //days: (state) => () => { state.days },
    days: (state) => state.days,
    kurse: (state) => state.kurse,
    favoritetypen: (state) => state.favoritetypen,

    kursprediction: (state) => state.kursprediction,
    kurstypen: (state) => state.kurstypen,
    srchtext: (state) => state.srchtext,

    typen: (state) => state.typen,
    emails: (state) => state.emails,
    user: (state) => state.user,
    chatgroups: (state) => state.chatgroups,
    errors: (state) => state.errors,
    permissions: (state) => state.permissions,
    stepmodels: (state) => state.stepmodels,
  },

  actions: {
    // SET_NAME : async (context, name) => {

    defaultvalues(context, vals: any) {
      context.commit('defaultvalues', vals);
    },
    felder(context, felder: any) {
      context.commit('felder', felder);
    },
    einstellungen(context, einst: Einstellungen) {
      context.commit('einstellungen', einst);
    },
    user(context, user: IUser) {
      context.commit('user', user);
    },
    errors(context, es: IInfo[]) {
      context.commit('errors', es);
    },
    permissions(context, es: PermissionModel[]) {
      context.commit('permissions', es);
    },

    medias(context, es: { [key: number]: IMedia[] }) {
      context.commit('medias', es);
    },
    chatgroups(context, groups: { [key: number]: IChatGroup[] }) {
      context.commit('chatgroups', groups);
    },
    emails(context, es: IEmail[]) {
      context.commit('emails', es);
    },

    srchlist(context, srchlist: Array<IFullText>) {
      context.commit('srchlist', srchlist);
    },

    typen(context, typen: Array<string>) {
      context.commit('typen', typen);
    },

    favoritetypen(context, typen: Array<string>) {
      if (typen instanceof Array) {
        context.commit('favoritetypen', typen);
      }
    },
    whatsups(context, whs: Array<IWhatsup>) {
      context.commit('whatsups', whs);
    },
    topnews(context, whs: Array<ITopNew>) {
      context.commit('topnews', whs);
    },
    kurse(context, ks: Array<IKurs>) {
      context.commit('kurse', ks);
    },
    kursprediction(context, ks: Array<IKursPrediction>) {
      context.commit('kursprediction', ks);
    },

    kurstypen(context, ks: Array<KursTypObject>) {
      context.commit('kurstypen', ks);
    },
    days(context, ds: Array<IDay>) {
      context.commit('days', ds);
    },
    day(context, w: Iappointment) {
      var days = context.state.days;
      if (!days) return;
      for (let indexday = 0; indexday < days.length; indexday++) {
        const day = days[indexday];

        var index = day.appointments.findIndex(
          (g: Iappointment) => g.base_id == w.base_id,
        );

        if (index > -1) {
          // days[indexday].appointments, 0, w);
          if (w.crud == 'delete') {
            days[indexday].appointments.splice(index, 1);
            return;
          } else {
            days[indexday].appointments[index] = w;
            // days[indexday].appointments[index] = w;
            console.debug('update Termin im Kalender' + JSON.stringify(w));
            return;
          }
        } else {
          if (new Date(day.date) == new Date(w.date)) {
            if (!w.crud || w.crud == 'create') {
              days[indexday].appointments.unshift(w);
              return;
            }
          }
        }
      }
    },
    termine(context, whs: Array<Iappointment>) {
      context.commit('termine', whs);
    },
    changewhatsup(context, wh: IWhatsup) {
      context.commit('changewhatsup', wh);
    },

    deletewhatsup(context, wh: IWhatsup) {
      context.commit('deletewhatsup', wh);
    },

    srchtext(context, s) {
      context.commit('srchtext', s);
    },
    stepmodels(context, model: StepModel | null) {
      context.commit('stepmodels', model);
    },
  },
  mutations: {
    clear(state) {
      state.user = <IUser>{};
      state.kurse = [];
      state.kursprediction = [];
      state.kurstypen = [];
      state.felder = {};
      state.days = new Array<IDay>();
      state.emails = new Array<IEmail>();
      state.whatsups = [];
      state.termine = [];
      state.errors = [];
      state.permissions = [];
      state.typen = [];
      state.medias = {};
      state.chatgroups = {};
      state.srchtext = null;
      state.defaultvalues = {};
    },

    deletewhatsup(state, w: IWhatsup) {
      const index = state.whatsups.findIndex((g) => g.Id === Number(w.Id));
      if (index > -1) {
        state.whatsups.splice(index, 0);
      }
    },
    changewhatsup(state, w: IWhatsup) {
      const index = state.whatsups.findIndex((g) => g.Id === Number(w.Id));

      if (index > -1) {
        const clientwhatsup = state.whatsups[index];
        if (w.crud == undefined) {
          w.crud = clientwhatsup.crud == 'create' ? 'update' : 'create';
          state.whatsups[index] = w;
        } else if (w.crud === 'delete') {
          state.whatsups.splice(index, 0);
          // state.whatsups[index] = w;
        } else {
          w.crud = 'update';
          state.whatsups[index] = w;
        }
      } else {
        w.crud = 'create';
        state.whatsups.unshift(w);
      }
    },
    medias(state, m) {
      state.medias = m;
    },

    felder(state, felder) {
      state.felder = felder;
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

    defaultvalues(state, r) {
      state.defaultvalues = r;
    },

    errors(state, r) {
      state.errors = r;
    },
    permissions(state, r) {
      state.permissions = r;
    },
    days(state, r) {
      state.days = r;
    },

    kurse(state, k) {
      state.kurse = k;
    },

    kursprediction(state, k) {
      state.kursprediction = k;
    },
    chatgroups(state, g) {
      state.chatgroups = g;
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

    stepmodels(state, model: StepModel | null) {
      state.stepmodels = model;
    },

    user(state, user: IUser) {
      state.user = user;
    },

    typen(state, typen: []) {
      state.typen = typen;
    },

    einstellungen(state, tyeinen: Einstellungen) {
      state.einstellungen = tyeinen;
    },
    favoritetypen(state, typen: []) {
      state.favoritetypen = typen;
    },
  },
});
