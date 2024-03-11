import { KursTypObject } from 'src/Services/enums';
import { IEmail, IUser, IBaseObjectResult, IWhatsup, ITopNew, Iappointment, IDay, IKurs, IKursPrediction, IFullText, IInfo } from 'src/Services/Interfaces';

export interface StateInterface {
  version: string;
}

export interface ExampleStateInterface {
    version: string,
    emails: Array<IEmail>,
    user: IUser,
    typen: any,
    favoritetypen: any,
    srchtxt: string,
    picture: IBaseObjectResult,
    whatsups: Array<IWhatsup>,
    topnews:  Array<ITopNew>,
    termine:  Array<Iappointment>,
    days:  Array<IDay>,
    kurse:  Array<IKurs>,
    kursprediction:  Array<IKursPrediction>,
    kurstypen:  Array<KursTypObject>,

    array: [],
    columns: [],
    srchlist:  Array<IFullText>,
    errors: IInfo[]
}

function state(): ExampleStateInterface {
  return {
    version: '1.0.0', // a simple property.
    emails: new Array<IEmail>(),
    user: <IUser>{},
    typen: <string[]>{},
    favoritetypen: <string[]>{},
    srchtxt: '',
    picture: <IBaseObjectResult>{},
    whatsups: new Array<IWhatsup>(),
    topnews: new Array<ITopNew>(),
    termine: new Array<Iappointment>(),
    days: new Array<IDay>(),
    kurse: new Array<IKurs>(),
    kursprediction: new Array<IKursPrediction>(),
    kurstypen: new Array<KursTypObject>(),

    array: <any>[],
    columns: <any>[],
    srchlist: new Array<IFullText>(),
    errors: [],
  };
}

export default state;
