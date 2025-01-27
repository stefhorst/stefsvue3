/* eslint-disable no-var */

import { indedbService } from '../api/indexdbService';
import { IUser, IInfo, IEncrypt, IBaseResult } from './Interfaces';
import BaseService from './BaseService';
import { globalInfoService } from './GlobalService';
import {
  HttpTransportType,
  HubConnection,
  HubConnectionBuilder,
  LogLevel,
} from '@microsoft/signalr';
import { inject } from 'vue';
import { InfoType } from './enums';
import { HttpCodes } from './httpCodes';

export interface IDataServices {
  InitUser(): Promise<any>;
  Init(email: string, psw: string): void;
  InitbyToken(token: string): void;
  get(url: string): Promise<any>;
  post<T>(url: string, obj: T): Promise<any>;
}

export default class DataServices extends BaseService implements IDataServices {
  _token = 'unbekannt';
  v_baseurl = '';

  gettoken(): string {
    return this._token;
  }

  CreateConnection(token: string): HubConnection {
    this._token = token;
    if (this.gettoken() == undefined) {
      globalInfoService.sendMessage(<IInfo>{
        msg: 'Token unbekannt hub starten geht nicht ',
        type: InfoType.debug,
      });
    }
    console.debug('env node_env ' + process.env.NODE_ENV);
    const url =
      process.env.NODE_ENV === 'production'
        ? 'https://m.stefhorst.de/core/stefshub'
        : 'http://localhost:9004/stefshub';

    return (
      new HubConnectionBuilder()
        .withUrl(`${url}?Token=${token}`, {
          accessTokenFactory: () => this.gettoken(),
          transport: HttpTransportType.WebSockets,
          skipNegotiation: true,
        })
        .configureLogging(
          process.env.NODE_ENV === 'production'
            ? LogLevel.Error
            : LogLevel.Debug,
        )
        //      .withAutomaticReconnect()

        .build()
    );
  }

  baseurl?: string = '';

  email = '';

  psw = '';

  InitbyToken(token: string): void {
    if (token == undefined) {
      globalInfoService.sendMessage(<IInfo>{
        msg: 'Token unbekannt...',
        error: 'Anmelden nicht möglich',
        type: InfoType.debug,
      });
    }
    this.headers = new Headers();
    this.headers = new Headers();
    this.headers.append('Access-Control-Allow-Origin', '*');
    this.headers.append(
      'Content-Type',
      'application/json, application/x-www-form-urlencoded',
    );
    this.headers.append('Access-Control-Allow-Methods', 'DELETE, POST, GET');
    this.headers.append('Access-Control-Request-Headers', 'token');
    this.headers.append('Access-Control-Request-Headers', 'access_token');
    this.headers.append(
      'Access-Control-Allow-Headers',
      'Access-Control-Request-Headers, token, Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With',
    );
    this.headers.append('token', token);
  }

  headers = new Headers();

  constructor() {
    super();
    this.v_baseurl = 'https://m.stefhorst.de/#/';
    this.baseurl = process.env.DEV
      ? 'http://localhost:44371/'
      : 'https://m.stefhorst.de/core/';
    console.debug('Vue Baseurl ' + process.env.BASE_URL);
    console.debug('Baseurl ' + this.baseurl);
  }

  /** gleiches Verschlüsselungsverfahrenwie auf Server  */
  Encrypt(cryptojs: any, decpryptkey: string, strvalue: string): string {
    try {
      if (cryptojs == undefined) {
        throw Error('crypto konnte nicht gestartet werden');
      }
      const cipherText = cryptojs.AES.encrypt(strvalue, decpryptkey).toString();

      return cipherText;
    } catch (e) {
      globalInfoService.sendMessage(<IInfo>{
        msg: 'Encrypion Fehler...',
        error: e,
      });
      return '';
    }
  }

  /** Holt den Serverschlüssel */
  public GetEncryptCode(baseid: number): Promise<IEncrypt> {
    return new Promise<IEncrypt>((resolve, reject) => {
      indedbService.db().then(
        (d) => {
          d.get('Kennung', baseid)
            .then((key) => {
              if (key == undefined) {
                return reject(
                  new Error(' Key nicht gefunden. Check Login ?! '),
                );
              }

              return resolve(key);
            })
            .catch((e) => reject(e));
        },
        (e) => reject(e),
      );
    });
  }

  public InitUser(): Promise<IUser> {
    const index = indedbService
      .db()
      .then((d) => {
        d.getAll('Login')
          .then((users) => {
            users.forEach((user) => user);
          })
          .then((data) => {
            console.info('user found');
          })
          .catch((e) => {
            d.deleteObjectStore('Login');
            return Promise.reject('error login db');
          });
      })
      .catch((e) => Promise.reject('error login db'));

    return Promise.reject();
  }

  public Init(email: string, psw: string): void {
    this.email = email;
    this.psw = psw;
    this.headers = new Headers();

    this.headers.append('Access-Control-Allow-Origin', '*');
    this.headers.append(
      'Content-Type',
      'application/json, application/x-www-form-urlencoded',
    );
    this.headers.append('Access-Control-Allow-Methods', 'DELETE, POST, GET');
    this.headers.append('Access-Control-Request-Headers', 'email, psw');
    // this.headers.append("Access-Control-Allow-Headers", "Access-Control-Request-Headers, email, psw, Content-Type, Access-Control-Allow-Headers, Authorization"),

    this.headers.append('application', 'Adressen');
    this.headers.append('email', this.email);
    this.headers.append('psw', this.psw);
  }

  public post<T, R>(url: string, obj: T): Promise<R> {
    const header = this.headers;

    //  url = "http://stefhorst.de/wcf/WcfRestService.svc/Link/vue";
    return fetch(this.baseurl + url, {
      method: 'POST',
      body: JSON.stringify(obj),
      mode: 'cors',
      headers: header,
    })
      .then((response) => {
        if (!response.ok) {
          var httperror = HttpCodes.codes.find(
            (f) => f.code.toLowerCase() == response.status.toLocaleString(),
          );
          if (httperror)
          {
            return response.json().then(f=>  Promise.reject( f ));
          }
          return Promise.reject(response.bodyUsed ? response.json() : response);
        }

        return response.json();
      })
      .then((e) => {
        if (e.error) {
          return Promise.reject(e);
        }
        return e;
      })
      .catch((e) => {
        return Promise.reject(<IBaseResult>{
          message: e.message ?? 'Fehler Serveraufruf',
          error: e.error ?? e,
        });
      });
  }

  public sendformData<R>(url: string, obj: any, _headers: Headers): Promise<R> {
    return fetch(this.baseurl + url, {
      method: 'POST',
      body: obj,
      mode: 'cors',
      headers: _headers,
    })
      .then((response) => {
        if (!response.ok) {
          var httperror = HttpCodes.codes.find(
            (f) => f.code.toLowerCase() == response.status.toLocaleString(),
          );
          if (httperror)
          {
            return response.json().then(f=>  Promise.reject( f ));
          }
          return Promise.reject(response.bodyUsed ? response.json() : response);
        }
        if ((response as any).error) {
          return Promise.reject(response);
        }
        return response.json();
      })
      .catch((e) => {
        return Promise.reject(<IBaseResult>{
          message: e.message ?? 'Fehler Serveraufruf',
          error: e.error ?? e,
        });
      });
  }

  download(url: string, filename: string, name: string) {
    const header = this.headers;
    var url = this.baseurl + url;
    var obj = {} as any;
    obj['filename'] = filename;
    return fetch(url, {
      method: 'POST',
      body: JSON.stringify(obj),
      mode: 'cors',
      headers: header,
    }).then((response) => {
      if (!response.ok) {
        var httperror = HttpCodes.codes.find(
          (f) => f.code.toLowerCase() == response.status.toLocaleString(),
        );
        if (httperror)
        {
          return response.json().then(f=>  Promise.reject( f ));
        }
        return Promise.reject(response.bodyUsed ? response.json() : response);
      }
      response
        .blob()
        .then((b) => {
          if (b.type.toString() == 'application/json') {
            return Promise.reject(new Error('Error File download'));
          } else {
            var url = window.URL.createObjectURL(b);
            var a = document.createElement('a');
            a.href = url;
            a.download = name;
            document.body.appendChild(a); // we need to append the element to the dom -> otherwise it will not work in firefox
            a.click();
            a.remove(); //afterwards we remove the element again
            return 'ok';
          }
        })
        .catch((e) => {
          return Promise.reject(<IBaseResult>{
            message: e.message ?? 'Fehler Serveraufruf',
            error: e.error ?? e,
          });
        });
    });
  }

  // https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS#Preflighted_requests
  public get<T>(url: string): Promise<T> {
    const header = this.headers;
    var url = this.baseurl + url;

    return fetch(url, {
      method: 'GET',
      mode: 'cors',
      // redirect: 'follow',
      // referrer: 'no-referrer', // no-referrer, *client
      headers: header,
    })
      .then((response) => {
        if (!response.ok) {
          var httperror = HttpCodes.codes.find(
            (f) => f.code.toLowerCase() == response.status.toLocaleString(),
          );
          if (httperror) {
            return response.json().then(f=>  Promise.reject( f ));
/*
            return Promise.reject(<IBaseResult>{
              message: httperror.phrase,
              error: httperror.description,
            });
             */
          }

          return Promise.reject(response.bodyUsed ? response.json() : response);
        }
        if ((response as any).Exception) {
          return Promise.reject(response);
        }

        return response.json();
      })
      .catch((e) => {
        return Promise.reject(<IBaseResult>{
          message: e.message ?? 'Fehler Serveraufruf',
          error: e.error ?? e,
        });
      });
  }
}

export const dataService = new DataServices();
