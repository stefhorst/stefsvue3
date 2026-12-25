/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-inferrable-types */

import DataServices, { dataService } from './DataServices';
import {
  IUser,
  IInfo,
  IWhatsup,
  INav,
  IToken,
  IStrValue,
  IEmail,
  IStrDetailValue,
  IBaseResult,
  IBaseObjectResult,
  IAppControl,
  Iappointment,
  IEncrypt,
  IKurs,
  ITopNew,
  IKursPrediction,
  IRelation,
  SignalConnectionState,
  PermissionModel,
  fieldnamedefintion,
} from './Interfaces';
import { indedbService } from '../api/indexdbService';
import BaseService from './BaseService';

import {
  globalInfoService,
  globalWhatsUpService,
  globalUserService,
  globalReceiveDetailsService,
  globalTopNewsReceiveService,
  globalappcontrolService,
  globalAppointmentService,
  globalKurseUpService,
  globalKursePredictionService,
  globalInnerLinkService,
} from './GlobalService';

import { ClassnameDefault, InfoType } from './enums';
import { HubConnection, HubConnectionState } from '@microsoft/signalr';
import store from 'src/store/store';
import router from 'src/router';
import { resolve } from 'dns';
import { SignalConstants } from 'os';
import { Platform } from 'quasar';
import {
  resumeFirebaseRegistration,
  unregisterFirebaseDevice,
} from './FirebaseNotifications';
import {
  clearAndroidImageCache,
  clearPwaImageCache,
  enablePwaImageCache,
  startAndroidImageCache,
} from './ImageCache';

// https://johnpapa.net/vue-typescript/
export default class LoginViewModel extends BaseService {

  timestamp: number = 0;
  trysetrights = new Array<PermissionModel>();
  iOs: boolean = false;
  isAndroid: boolean = false;
  isDesktop: boolean = false;

  getPicture(): Promise<IBaseObjectResult> {
    if (store.state.picture !== undefined) {
      return Promise.resolve(store.state.picture);
    }

    const url = `Service/GetPicture/${store.getters.user.email}`;
    dataService.InitbyToken(store.getters.user.token);
    const promise = dataService.get<IBaseObjectResult>(url);

    promise.catch((r) => {
      globalInfoService.sendMessage(<IInfo>{
        error: r,
        msg: 'Bild holen',
        type: InfoType.debug,
      });
    });
    promise.then((t) => {
      store.state.picture = t;
    });

    return promise;
  }

  emails: IEmail[];

  logoutsucessevent(logoutevent: Event): void {
    globalInfoService.sendMessage(<IInfo>{
      msg: 'Good bye....',
      type: InfoType.info,
    });

    store.commit('clear');
    window.location.assign('http://stefhorst.de');
    indedbService.deleteDB();
  }

  logouterrorevent(logoutevent: Event): void {
    store.commit('clear');
    globalInfoService.sendMessage(<IInfo>{
      msg: 'Logged out',
      error: 'Error while getting out here.',
    });
  }
  vibrate(): void {
    navigator.vibrate(500);
  }

  async share(shareData: ShareData) {
    if (navigator.canShare(shareData)) {
      await navigator.share(shareData);
    } else {
      globalInfoService.sendMessage(<IInfo>{
        msg: 'Fehler beim Daten teilen. Nicht erlaubt hier :( ',
        type: InfoType.warning,
        error: null,
        link: shareData?.url,
      });
    }
  }

  logOut(): void {
    globalInfoService.sendMessage(<IInfo>{
      msg: 'Try logging out',
      type: InfoType.info,
    });

    this.GetUser().then(
      async (user) => {
        try {
          await clearAndroidImageCache();
          await clearPwaImageCache();
        } catch (error) {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Bildcache konnte beim Abmelden nicht gelöscht werden.',
            type: InfoType.error,
            error,
          });
          return;
        }
        try {
          await unregisterFirebaseDevice(user.token);
        } catch (error) {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Benachrichtigungen konnten nicht abgemeldet werden.',
            type: InfoType.error,
            error,
          });
        }
        await this.clearSignal();
        this.data.InitbyToken(user.token);
        this.data.get<any>('Service/logout').then(
          (token) => {
            indedbService.db().then((d) => {
              d.close();
              const request = indedbService.deleteDB();
              request.onsuccess = this.logoutsucessevent;
              request.onerror = this.logouterrorevent;
            });

            globalInfoService.sendMessage(<IInfo>{
              msg: 'Logging out',
              type: InfoType.loading,
            });
          },
          async (e) => {
            try {
              await startAndroidImageCache();
              await enablePwaImageCache();
            } catch (error) {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Bildcache konnte nicht wieder aktiviert werden.',
                type: InfoType.error,
                error,
              });
            }
            resumeFirebaseRegistration(user.token);
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Error Logging out',
              type: InfoType.error,
              error: e,
            });
          },
        );
      },
      (e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Error while Logging out',
          type: InfoType.error,
          error: e,
        });
      },
    );
  }

  hasSignalConnection: SignalConnectionState =
    SignalConnectionState.Notconnected;

  email: string;

  psw: string;

  kennnummer: string = '';

  kennnummerEnabled: boolean = false;

  title: string = '';

  encryptcode: string;

  data = new DataServices();

  naventries: Array<INav> = [];

  typen: Array<string>;

  connection: HubConnection | null;

  private signalStart: Promise<HubConnection> | null = null;

  private resumeHooked = false;

  constructor() {
    super();
    this.timestamp = new Date().getUTCMilliseconds();

    this.email = '';
    this.psw = '';
    this.encryptcode = '';
    this.title = 'Login';

    this.naventries = Array<INav>();
    this.connection = <HubConnection>{};

    this.typen = new Array<string>();
    this.emails = new Array<IEmail>();

    const redirectToLogin = () => {
      if (router.currentRoute.value.path !== '/forgotpassword') {
        router.push('/login');
      }
    };

    if (Platform.is.ios) {
      this.iOs = true;
    } else if (Platform.is.android) {
      this.isAndroid = true;
    } else if (Platform.is.desktop) {
      this.isDesktop = true;
    }

    router
      .isReady()
      .then((r) => {
        this.GetUser()
          .then((user) => {
            this.TryLoginwithToken(user.token)
              .then((user) => {
                store.dispatch('user', user);
                globalInfoService.sendMessage(<IInfo>{
                  msg: '',
                  type: InfoType.finished,
                });
              })
              .catch((e) => {
                redirectToLogin();
                globalInfoService.sendMessage(<IInfo>{
                  msg: 'Noch nicht angemeldet....',
                  error: e,
                  type: InfoType.LoginError,
                });
              });
          })
          .catch((e) => {
            redirectToLogin();
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Noch nicht angemeldet....',
              error: e,
              type: InfoType.info,
            });
          });
      })
      .catch((e) => {
        redirectToLogin();
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Noch nicht angemeldet....',
          error: e,
          type: InfoType.Login,
        });
      });

    router.beforeEach(async (to) => {
      if (to.query.token != undefined && to.query.token.length > 0) {
        return this.TryLoginwithToken(to.query.token)
          .then((us) => {
            if (to.query && to.query.token) {
              const user = store.getters.user;
              user.token = to.query.token.toString();
              store.dispatch('user', user);
            }
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Hi ' + us.name + ", welcome again",
              error: '',
              type: InfoType.success,
            });
            return {
              path: '/whatsup',
              query: {},
            };
          })
          .catch((g) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Anmeldung ist abgelaufen....',
              error: g,
            });
            return {
              path: '/login',
              query: { to: to.fullPath },
            };
          });
      } else if (
        !this.loggedin() &&
        to.path !== '/login' &&
        to.path !== '/forgotpassword'
      ) {
        return this.TryLogin()
          .then((user) => {
            store.dispatch('user', user);
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Hi ' + user.name,
              error: '',
              type: InfoType.success,
            });
            return {
              path: '/whatsup',
              query: {},
            };
          })
          .catch((g) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Anmeldung ist abgelaufen....',
              error: g,
            });
            return {
              path: '/login',
              query: { to: to.fullPath },
            };
          });
      } else if (!this.loggedin() && to.path !== '/login') {
        try {
          const user = await this.TryLogin();
          store.dispatch('user', user);
          globalInfoService.sendMessage(<IInfo>{
            msg: '',
            type: InfoType.finished,
          });
          globalUserService.sendMessage(user);

          if (user.token) {
            this.getTypen(user.token);
            this.initRechte(user.email);
          }
        } catch (g) {
          console.info(`before fullpath to ${to.fullPath}`);
          return {
            path: '/login',
            query: { to: to.fullPath, token: to.query.token },
          };
        }
      } else {
        return;
      }
    });

    router.afterEach((g) => {
      //  globalInfoService.sendMessage(<IInfo>{});
      /*  if (g.fullPath.indexOf('/') > -1) {
        globalappcontrolService.sendMessage(<IAppControl>{
          searchmenuenabled: true,
        });
      } */
    });
  }

  loggedin(): boolean {
    return (
      store &&
      store.getters &&
      store.getters.user !== undefined &&
      store.getters.user.token &&
      store.getters.user.token.length > 0
    );
  }

  CanSaveEnccryptCode(): boolean {
    if (!store.getters.user) return false;
    if (!this.encryptcode) return false;
    if (this.encryptcode.length < 3) return false;
    return true;
  }

  /** Schlüssel festlegen für sichere Übertragenung */
  onSaveEnccryptCode(): void {
    if (!store.getters.user) return;
    const dbservice = indedbService;

    const value = dbservice
      .db()
      .then((db) => {
        db.delete('Kennung', store.getters.user.base_id)
          .then((delted) => {
            const kennung = <IEncrypt>{
              base_id: store.getters.user.base_id,
              key: this.encryptcode,
            };

            db.put('Kennung', kennung)
              .then((q) => {
                //
                globalInfoService.sendMessage(<IInfo>{
                  msg: 'Encyrptcode gesichert..',
                  type: InfoType.info,
                });
              })
              .catch((r) => {
                globalInfoService.sendMessage(<IInfo>{
                  msg: 'Storing encypt key fails',
                  error: r,
                  type: InfoType.debug,
                });
              });
          })
          .catch((de) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Reinigen store',
              error: de,
              type: InfoType.debug,
            });
          });
      })
      .catch((e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Init db fails',
          error: e,
          type: InfoType.debug,
        });
      });
  }

  trysetPermissions(user: string) {
    this.trysetrights.forEach((m) => {
      setTimeout(() => {
        // CreatePermission
        const p = <PermissionModel>{};
        p.Psw = '';
        p.User_id = user;
        p.Functionname = m.Functionname;
        p.Description = m.Description;
        p.Classname = m.Classname;
        p.Permissionname = m.Permissionname;
        p.Appname = 'Adressen';
        p.Group_Permission_id = 0; // ermitteln
        const url = 'Rechte/SetPermissionofUser';
        dataService.InitbyToken(store.getters.user.token);
        dataService.post<PermissionModel, PermissionModel>(url, p).then(
          (g) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Speichern ' + m.Permissionname + ' ' + m.Functionname,
              error: p,
              type: InfoType.debug,
            });
          },
          (e) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Fehler beim Sichern von Rechten ',
              error: e,
            });
          },
        );
      });
    }, 8000);
    this.initRechte(store.getters.user.email);
    this.trysetrights = [];
  }

  hasPermission(
    permissionnAME: string,
    classname: string,
    methodname: string,
    descript: string,
  ): boolean {
    let result = false;
    if (store.getters.user == undefined) return false;
    if (store.getters.user.email == undefined) return false;


    const berechtigungen = store.getters.permissions as PermissionModel[];
    // console.log(JSON.stringify(berechtigungen));
    if (berechtigungen && berechtigungen instanceof Array) {
      const fd =
        berechtigungen.find(
          (p) =>
            p.Functionname.toLowerCase() == methodname.toLowerCase() &&
            p.Classname.toLowerCase() == classname.toLowerCase() &&
            p.Permissionname.toLowerCase() == permissionnAME.toLowerCase(),
        ) != undefined;
      if (
        this.trysetrights.find(
          (a) =>
            a.Permissionname == permissionnAME &&
            a.Classname == classname &&
            a.Functionname == methodname,
        ) == undefined
      ) {
        this.trysetrights.push(<PermissionModel>{
          Appname: 'Adressen',
          Classname: classname,
          Permissionname: permissionnAME,
          Functionname: methodname,
          Description: descript,
        });
      }
      if (fd) return fd;
    }
    if (store.getters.user.email.toLowerCase() == 'stefhorst@hotmail.com') {
    //  result = true;
    // this.trysetPermissions("stefhorst@hotmail.com");
    }
    return result;
  }

  getEmails(token: string, cache: boolean): Promise<IEmail[]> {
    if (cache && store.getters.emails && store.getters.emails.length > 0) {
      return Promise.resolve(store.getters.emails);
    }
    const url = 'Service/GetEmails';
    dataService.InitbyToken(token);
    const p = dataService.get<IEmail[]>(url);
    p.then((g) => {
      this.emails = g.map(
        (f) =>
          <IEmail>{
            name: f.name,
            email: f.email,
            gif: f.gif,
            emailname: `${f.name} [${f.email}]`,
          },
      );

      store.dispatch('emails', this.emails);
    }).catch((e) => {
      globalInfoService.sendMessage(<IInfo>{
        msg: 'Load Emails fails...',
        error: e,
        type: InfoType.error,
      });
    });
    return p;
  }

  getTypen(token: string): Promise<string[]> {
    if (store.getters.typen && store.getters.typen.length > 0)
      return Promise.resolve(store.getters.typen);
    return new Promise<string[]>((resolve, reject) => {
      this.typen = Array<string>();
      const url = 'Service/getTypen';
      dataService.InitbyToken(token);
      dataService
        .get<string[]>(url)
        .then((g) => {
          this.typen = g;
          store.dispatch('typen', g);
          resolve(g);
        })
        .catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Load Typen fails...',
            error: e,
            type: InfoType.error,
          });
          resolve([]);
        });
    });
  }

  getFelder(typname: string, token: string) {
    typname = typname.toLowerCase();
    const obj = store.getters.felder;
    if (obj[typname] != undefined) return;
    dataService.InitbyToken(token);
    const urlfieldnames = 'Service/GetFields/' + typname;
    dataService
      .get<fieldnamedefintion[]>(urlfieldnames)
      .then((g) => {
        const obj = store.getters.felder;
        obj[typname] = g;
        store.dispatch('felder', obj);
      })
      .catch((e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Felder laden geht nich...',
          error: e,
          type: InfoType.error,
        });
      });
  }

  createNaventries(user: IUser): Promise<INav[]> {
    return new Promise<INav[]>((resolve, reject) => {
      const url = 'Service/GetValues?str_value=[Favorit=Ja]&typname=Links';
      dataService.InitbyToken(user.token);
      dataService
        .get<IStrValue[]>(url)
        .then((g) => {
          this.naventries = g.map(
            (h) =>
              <INav>{
                base_id: h.base_id,
                title: h.strvalue,
                modus: 'noedit',
                typ: 'Links',
              },
          );
          resolve(this.naventries);
        })
        .catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Menue load fails',
            error: e,
            type: InfoType.error,
          });
          resolve(this.naventries);
        });
    });
  }

  /** Return des angemeldete Useers */
  public GetUser(): Promise<IUser> {
    return new Promise<IUser>((resolve, reject) => {
      indedbService
        .db()
        .then(
          (d) => {
            d.getAll('Login')
              .then((users) => {
                if (users.length > 0 && users[0].token) {
                  d.close();
                  resolve(users[0]);
                } else {
                  reject(
                    new Error(
                      'User wurde nicht gefunden / nicht angemeldet. ?',
                    ),
                  );
                }
              })
              .catch((e) => reject(e));
          },
          (e) => {
            reject(e);
          },
        )
        .catch((e) => reject(e));
    });
  }

  TryLoginwithToken(token: any): Promise<IUser> {
    return new Promise<IUser>((resolve, reject) => {
      {
        store.commit('clear');
        dataService.InitbyToken(token);
        dataService
          .get<IUser>('Service/GetUserInfos')
          .then((u) => {
            u.token = token;
            store.dispatch('user', u);

            this.email = u.email;
            globalUserService.sendMessage(store.getters.user);
            const value = indedbService
              .db()
              .then((db) => {
                db.put('Login', u)
                  .then((q) => {
                    this.getTypen(token);
                    this.initRechte(u.email);
                    db.close();
                    resolve(u);
                  })
                  .catch((r) => {
                    globalInfoService.sendMessage(<IInfo>{
                      msg: 'Storing user fails',
                      error: r,
                      type: InfoType.debug,
                    });
                  });
              })
              .catch((e) => {
                globalInfoService.sendMessage(<IInfo>{
                  msg: 'Init db fails',
                  error: e,
                  type: InfoType.debug,
                });
              });
          })
          .catch((e) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Fehler : Init Link ',
              error: e,
              type: InfoType.error,
            });
            reject(
              new Error(
                'User für Anmeldung nicht gefunden oder nicht mehr gültig.',
              ),
            );
          });
      }
    });
  }

  TryLogin(): Promise<IUser> {
    return new Promise<IUser>((resolve, reject) => {
      indedbService
        .db()
        .then((d) => {
          d.getAll('Login')
            .then((users) => {
              if (users.length == 1 && users[0].token) {
                const user = users[users.length - 1];
                store.dispatch('user', user);
                d.close();

                resolve(user);
              } else {
                users.forEach((u) => {
                  d.delete('Login', u.base_id);
                });

                reject(new Error('User not identified....Login again...'));
              }
            })
            .catch((ex) => {
              reject(ex);
            });
        })
        .catch((e) => {
          reject(e);
        });
    });
  }

  refreshonServer(user: IUser): Promise<IBaseResult> {
    this.data.InitbyToken(user.token);
    if (this.hasSignalConnection == SignalConnectionState.Initialise) {
      return Promise.resolve(<IBaseResult>{ message: 'still Working ' });
    }
    return this.data
      .get<IBaseResult>(
        'service/start/' +
          (this.hasSignalConnection == SignalConnectionState.Connected),
      )
      .then(
        (result) => {
          if (this.connection?.state === 'Connected') {
            this.hasSignalConnection = SignalConnectionState.Connected;
          }
          globalInfoService.sendMessage(<IInfo>{
            msg: `${result?.error} ${result?.message}`,
            type: InfoType.debug,
          });
          return result;
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            error: e,
            msg: 'Aktualisieren der Meldungen',
            type: InfoType.debug,
          });

          return <IBaseResult>{
            error: e.Exception,
            message: 'Fehler Aktualisieren der Meldungen',
          };
        },
      );
  }

  hookEvents(): void {
    this.connection.on('updateKursinfos', (details: ITopNew[]) => {
      details.forEach((w) => {
        w.Typ = 'kursinfo';
      });
      this.receiveTopNews(details);
    });

    this.connection.on('updateInnerLinks', (details: IRelation[]) => {
      globalInnerLinkService.sendMessage(details);
    });

    this.connection.on('updateKursPrediction', (details: IKursPrediction[]) => {
      globalKursePredictionService.sendMessage(details);
      globalInfoService.sendMessage(<IInfo>{
        msg: 'Prediction ' + details.length,
        error: null,
        type: InfoType.debug,
      });
    });

    this.connection.on('updateTopNews', (details: ITopNew[]) => {
      this.receiveTopNews(details);
    });

    this.connection.on('updateKurse', (details: IKurs[]) => {
      globalKurseUpService.sendMessage(details);
    });

    this.connection.on('updateWhatsups', (details: IWhatsup[]) => {
      globalWhatsUpService.sendMessage(details);
    });

    this.connection.on('updateDetails', (details: IStrDetailValue[]) => {
      details.forEach((w) => {
        globalReceiveDetailsService.sendMessage(<IStrDetailValue>w);
      });
    });

    this.connection.on('updateTermine', (details: Iappointment[]) => {
      globalAppointmentService.sendMessage(<Iappointment[]>details);
    });
  }

  private receiveTopNews(details: ITopNew[]): void {
    const topnews = [...store.state.topnews];
    details.forEach((news) => {
      const index = topnews.findIndex((item) => item.Id === news.Id);
      if (index >= 0) {
        news.crud = 'update';
        topnews[index] = news;
      } else {
        topnews.unshift(news);
      }
      globalTopNewsReceiveService.sendMessage(news);
    });
    store.dispatch('topnews', topnews);
  }

  initRechte(email: string) {
    const url = 'Rechte/GetPermissionofUser/' + email + '/all';
    dataService.InitbyToken(store.getters.user.token);
    dataService.get<PermissionModel[]>(url).then(
      (g) => {
        store.dispatch('permissions', g);
      },
      (e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Getting permissions',
          error: e,
        });
      },
    );
  }

  // https://endgrate.com/blog/using-the-webhook-api-to-push-data-in-javascript
  // https://discordjs.guide/popular-topics/webhooks.html#fetching-a-single-webhook

  initWebhook(user: IUser) {
    this.data.InitbyToken(user.token);
  }

  isSignalConnected(): boolean {
    return this.connection?.state === HubConnectionState.Connected;
  }

  /** Reconnects SignalR after the app comes back to foreground or online. */
  resumeSignal(): void {
    if (this.isSignalConnected()) return;
    const user = store.getters.user as IUser;
    if (!user?.token) return;
    globalInfoService.sendMessage(<IInfo>{
      msg: 'Resume -> signalr state ' + (this.connection?.state ?? 'none'),
      type: InfoType.debug,
    });
    this.initSignal(user.token)
      .then((c) => {
        if (c?.state === HubConnectionState.Connected) {
          this.refreshonServer(user);
        }
      })
      .catch((error) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Connection signalhub fails',
          type: InfoType.debug,
          error,
        });
      });
  }

  private hookResume(): void {
    if (this.resumeHooked) return;
    this.resumeHooked = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.resumeSignal();
    });
    window.addEventListener('online', () => this.resumeSignal());
  }

  initSignal(token: string): Promise<HubConnection | null> {
    this.hookResume();
    if (this.isSignalConnected()) return Promise.resolve(this.connection);
    // Share a running start so parallel callers don't open duplicate connections.
    if (this.signalStart) return this.signalStart;

    const old = this.connection;
    const stopOld =
      old && typeof old.stop === 'function'
        ? old.stop().catch(() => undefined)
        : Promise.resolve();

    this.signalStart = stopOld
      .then(() => {
        const conn = dataService.CreateConnection(token);
        this.connection = conn;
        this.hookEvents();
        return conn.start().then(() => {
          globalInfoService.sendMessage(<IInfo>{
            type: InfoType.debug,
            msg: 'signalr connected ' + conn.state.toString(),
          });
          this.hasSignalConnection = SignalConnectionState.Connected;
          conn.onreconnecting(() => {
            if (conn === this.connection)
              this.hasSignalConnection = SignalConnectionState.Notconnected;
          });
          conn.onreconnected(() => {
            if (conn !== this.connection) return;
            this.hasSignalConnection = SignalConnectionState.Connected;
            this.refreshonServer({ ...store.getters.user, token });
          });
          conn.onclose(() => {
            if (conn === this.connection)
              this.hasSignalConnection = SignalConnectionState.Notconnected;
          });
          return conn;
        });
      })
      .catch((error) => {
        this.hasSignalConnection = SignalConnectionState.Notconnected;
        throw error;
      })
      .finally(() => {
        this.signalStart = null;
      });
    return this.signalStart;
  }

  /** Zur Passwort-vergessen-Seite wechseln */
  onForgotPassword(event: any): void {
    router.push({
      path: '/forgotpassword',
      query: this.email ? { email: this.email } : {},
    });
  }

  onLogin(event: any, to: string): void {
    try {
      to = to || '/';
      console.info(`onlogin to  ${to}`);
      store.commit('clear');

      const dbservice = indedbService;

      this.title = 'Log in';
      // mit zugeschickter Kennnummer statt Passwort anmelden
      const psw =
        this.kennnummerEnabled && this.kennnummer ? this.kennnummer : this.psw;
      this.data.Init(this.email, psw);

      globalInfoService.sendMessage(<IInfo>{
        msg: 'Clear ',
        type: InfoType.Login,
      });

      const deldbservice = clearAndroidImageCache()
        .then(() => clearPwaImageCache())
        .then(() => startAndroidImageCache())
        .then(() => enablePwaImageCache())
        .then(() => indedbService.clear());
      deldbservice
        .then((f) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Try login ',
            type: InfoType.Login,
          });
          this.data
            .get<IToken>('Service/InitbyEmail')
            .then((token) => {
              this.data.InitbyToken(token.token);
              this.data
                .get<IUser>('Service/GetUserInfos')
                .then((result) => {
                  const user = result as IUser;
                  user.token = token.token;
                  store.dispatch('user', user);
                  globalUserService.sendMessage(store.getters.user);
                  this.getTypen(user.token);

                  this.initRechte(user.email);

                  if (result) {
                    const value = dbservice
                      .db()
                      .then((db) => {
                        db.put('Login', result)
                          .then((q) => {
                            db.close();
                            let route = null;
                            if (
                              to !== undefined &&
                              to.length > 0 &&
                              to.startsWith('/') &&
                              to.indexOf('login') == -1
                            ) {
                              console.info(` goto > ${to}`);
                              route = router.push(to);
                            } else {
                              console.info(` goto  /whatsup`);
                              route = router.push('/whatsup');
                            }
                            if (route)
                            {
                            route
                              .then(async () => {
                                await this.clearSignal();
                                this.initSignal(user.token).catch((error) => {
                                  globalInfoService.sendMessage(<IInfo>{
                                    msg: 'Connection signalhub fails',
                                    type: InfoType.warning,
                                    error,
                                  });
                                });
                              })
                              .catch((e) => {
                                globalInfoService.sendMessage(<IInfo>{
                                  msg: 'Routing failed',
                                  error: e,
                                  type: InfoType.LoginError,
                                });
                              });
                            }
                          })
                          .catch((r) => {
                            globalInfoService.sendMessage(<IInfo>{
                              msg: 'Storing user fails',
                              error: r,
                              type: InfoType.LoginError,
                            });
                            router.push('/whatsup');
                          });
                      })
                      .catch((e) => {
                        globalInfoService.sendMessage(<IInfo>{
                          msg: 'Init db fails',
                          error: e,
                          type: InfoType.LoginError,
                        });
                      });
                  }
                })
                .catch((e) => {
                  globalInfoService.sendMessage(<IInfo>{
                    msg: 'Getting Userdata fails',
                    error: e,
                    type: InfoType.LoginError,
                  });
                });
            })
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Login failed',
                error: e,
                type: InfoType.LoginError,
              });
              const request = indedbService.deleteDB();
            });
        })
        .catch((error) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Clearing local data failed',
            error,
            type: InfoType.LoginError,
          });
        });
    } catch (ex) {
      globalInfoService.sendMessage(<IInfo>{
        msg: 'Login error',
        error: ex,
        type: InfoType.LoginError,
      });
      const request = indedbService.deleteDB();
    }
  }
  async clearSignal(): Promise<void> {
    const connection = this.connection;
    const signalStart = this.signalStart;

    this.connection = null;
    this.hasSignalConnection = SignalConnectionState.Initialise;
    this.signalStart = null;

    if (signalStart) {
      await signalStart.catch(() => undefined);
    }

    if (connection && typeof connection.stop === 'function') {
      await connection.stop().catch((error) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'SignalR-Verbindung konnte nicht sauber beendet werden',
          type: InfoType.debug,
          error,
        });
      });
    }
  }

  ongetServerinfos(): void {
    if (store.getters.user) {
      router.push('/grid/serverinfos');
    }
  }

  ongetLog(): void {
    if (store.getters.user) {
      router.push('/grid/log');
    }
  }

  ongetConsole(): void {
    if (store.getters.user) {
      router.push('/grid/console');
    }
  }

  CanShowLog(): boolean {
    return this.hasPermission(
      'Logging',
      'Service',
      'CanShowLog',
      'Log darf angezeigt werden',
    );
  }

  canOutlook() : boolean {

    return this.hasPermission(
      'Webserver-Admin',
      'Service',
      'CanConnectOutlook',
      'Outlook verbinden',
    );
  }

  canDataSave(): boolean {
    return this.hasPermission(
      'Webserver-Admin',
      'Service',
      'CanDataSave',
      'Datensicherung durchführen',
    );
  }

  canNeuStart(): boolean {
    return this.hasPermission(
      'Webserver-Admin',
      'Service',
      'CanNeuStart',
      'Miniserver wird neu gestartet',
    );
  }

  canSendEmail(model: any): boolean {
    return this.hasPermission(
      'Emails',
      'Emails',
      'Emails',
      'Emails versenden ',
    );
  }
  AllowReport(): boolean {
    return this.hasPermission(
      'Reports',
      'Service',
      'AllowReport',
      'Report erstellen',
    );
  }

  AllowKurse(): boolean {
    return (
      store &&
      store.getters.kurse &&
      store.getters.kurse.length > 0 &&
      this.hasPermission(
        'Aktien',
        'Service',
        'AllowKurse',
        'Aktienkurse Übersicht erstellen',
      )
    );
  }

  AllowPrint(): boolean {
    return this.hasPermission(
      'Reports',
      'Service',
      'AllowPrint',
      'Bericht drucken/ senden',
    );
  }
  AllowSaveEnccryptCode(): boolean {
    return this.hasPermission(
      'SichererText',
      'Service',
      'AllowSaveEnccryptCode',
      'Verschlüsselungscode festlegen',
    );
  }

  goback(): void {
    store.dispatch('stepmodels', null);
    window.history.back();
  }

  onClose(): void {
    this.logOut();
  }

  onNeuStart(): void {
    globalInfoService.sendMessage(<IInfo>{
      msg: '',
      type: InfoType.loading,
      error: '',
    });
    dataService.InitbyToken(store.getters.user.token);
    const url = 'Service/DoCommand/restart';
    dataService
      .get<IBaseResult>(url)
      .then((d) => {
        globalInfoService.sendMessage(<IInfo>{ msg: ' :) ', error: '' });
      })
      .catch((e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Start server error',
          error: e,
          type: InfoType.debug,
        });
      });
  }

  canEinstellungen(): boolean {
    return store.getters.user && store.getters.user.base_id_einstellungen > 0;
  }

  onRechte(): void {
    router.push(`/rechte`);
  }
  onFelder(): void {
    router.push(`/grid/fieldnames`);
  }

  onTypen(): void {
    router.push(`/grid/typen`);
  }

  onEinstellungen(): void {
    router.push(
      `/dyn/${store.getters.user.base_id_einstellungen}/update/Einstellungen`,
    );
  }

  onWhatsupClean(): void {
    globalInfoService.sendMessage(<IInfo>{
      msg: '',
      type: InfoType.loading,
      error: '',
    });

    dataService.InitbyToken(store.getters.user.token);
    const url = 'Service/clearoldwhatsup';
    dataService
      .get<IBaseResult>(url)
      .then((d) => {
        globalInfoService.sendMessage(<IInfo>{ msg: d.message, error: null });
      })
      .catch((e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'clean error',
          error: e,
          type: InfoType.debug,
        });
      });
  }

  onDataSave(): void {
    globalInfoService.sendMessage(<IInfo>{
      msg: '',
      type: InfoType.loading,
      error: null,
    });
    dataService.InitbyToken(store.getters.user.token);
    const url = 'Service/DoCommand/backup';
    dataService
      .get<IBaseResult>(url)
      .then((d) => {
        globalInfoService.sendMessage(<IInfo>{ msg: ' :) ', error: null });
      })
      .catch((e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Save backuped error',
          error: e,
          type: InfoType.debug,
        });
      });
  }

  onDataClean(): void {
    globalInfoService.sendMessage(<IInfo>{
      msg: '',
      type: InfoType.loading,
      error: null,
    });
    dataService.InitbyToken(store.getters.user.token);
    const url = 'Service/DoCommand/clean';
    dataService
      .get<IBaseResult>(url)
      .then((d) => {
        globalInfoService.sendMessage(<IInfo>{ msg: ' :) ', error: null });
      })
      .catch((e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Clean error',
          error: e,
          type: InfoType.debug,
        });
      });
  }
}
