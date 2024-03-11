import { KursTypObject } from 'src/Services/enums';
import { IUser, IDay, IEmail, IFullText, IWhatsup, ITopNew, IKurs, IKursPrediction, Iappointment, IInfo } from 'src/Services/Interfaces';
import { ActionTree } from 'vuex';

import { ExampleStateInterface, StateInterface } from './state';

const actions: ActionTree<ExampleStateInterface, StateInterface> = {
  clear(context)
  {
    context.commit('user', <IUser>{});
    context.commit('days', new Array<IDay>());
    context.commit('emails', new Array<IEmail>());
    context.commit('whatsups', []);
    context.commit('termine', []);

  },
  // SET_NAME : async (context, name) => {

  errors(context, es: IInfo[]) {
    context.commit('errors', es);
  },

  user(context, user: IUser) {
    context.commit('user', user);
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
    context.commit('favoritetypen', typen);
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

  }
  ,
  day(context, w: Iappointment) {
      const days = context.state.days;
      for (let indexday = 0; indexday < days.length; indexday++) {
          const day = days[indexday];

          const index = day.appointments.findIndex(
            (g : Iappointment)  => g.base_id == w.base_id
          );

          if (index > -1) {
            // days[indexday].appointments = w;
            if (w.crud == 'delete') {
              days[indexday].appointments.splice(index, 1);
              return;

            } else {
              days[indexday].appointments[index] = w;
              // days[indexday].appointments[index] = w;
              // console.debug('update Termin im Kalender' + JSON.stringify(w) );
               return;
            }

          } else {
            if ( new Date(day.date) == new Date(w.date)) {
            if ( !w.crud ||  w.crud == 'create' ) {
              days[indexday].appointments.unshift(w);
              return;
            }
          }
        }
      }

  }
  ,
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

};

export default actions;
