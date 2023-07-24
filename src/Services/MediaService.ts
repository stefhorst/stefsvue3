import store from 'src/store/store';
import BaseService from './BaseService';
import { dataService } from './DataServices';
import { globalInfoService, globalUpdateMediaService } from './GlobalService';
import { IInfo, IMedia, IMediaConvert, IMediaDynamic } from './Interfaces';
import { InfoType } from './enums';

export default class MediaService extends BaseService {
  medias: IMedia[] = [];

  convert(base_id: number, media: IMedia, typ: string): Promise<IMediaDynamic> {
    return new Promise<IMediaDynamic>((resolve, reject) => {
      const p = <IMediaConvert>{
        typ: typ,
        media: media,
        base_id: base_id,
      };
      dataService.InitbyToken(store.getters.user.token);
      dataService
        .post<IMediaConvert, IMediaConvert>('Service/mediaConvert', p)
        .then((d: IMediaConvert) => {
          media = d.media;
          globalUpdateMediaService.sendMessage(p);
          this.loadMedias(base_id);

          const add = d.media as IMediaDynamic;
          add.query = '?' + new Date().getMilliseconds().toString();
          //  this.linkadd = add;
          resolve(add);
        })
        .catch((ex: any) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: media.name + ' ' + typ,
            type: InfoType.error,
            error: ex,
          });
          reject(null);
        });
    });
  }

  loadMedias(baseid: number): void {
    dataService.InitbyToken(store.getters.user.token);
    const url = 'Service/GetMedias/' + baseid;
    dataService.get<IMedia[]>(url).then(
      (g) => {
        this.medias = g;
        const obj: { [key: number]: IMedia[] } = {};
        obj[baseid] = g;
        store.dispatch('medias', obj);
      },
      (e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Bilder und Videos / Audio laden ging nicht...',
          error: e,
        });
      },
    );
  }
}
