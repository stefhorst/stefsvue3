import { InfoType, KursType, SearchType } from './enums';

export interface StepModel {
  step: number;
  data: IStrValue[];
}

export class PermissionMethod {
  Id: number;
  Group_Permission_id: number;
  FunctionName: string;
  Classname: string;

  Message: string;

  Hideelement: boolean;
  Description: string;
}

export class PermissionModel {
  User_id: string;

  Permission_id: number;

  Permissionname: string;
  Permission_User_id: number;

  Group_Permission_id: number;
  Method_id: number;

  Id: number;
  Classname: string;

  Functionname: string;

  Description: string;

  Message: string;
  Appname: string;
  Psw: string;
}

export class PermissionBaseModel {
  Permission_id: number;

  Permissionname: string;

  Group_Permission_id: number;
  Method_id: number;

  Id: number;
  Classname: string;

  Functionname: string;

  Description: string;

  Message: string;
  Appname: string;
}
export interface Permission {
  Permission_id: number;
  Permissionname: string;
}

export interface PermissionGroup {
  Group_permission_id: number;
  Permissionname: string;
}

export interface WebhookSubscription {
  Topic: string;
  Callback: string;
}

export interface IErrorResult {
  Exception: any;
  Message: string;
}

export interface IdName {
  id: number;
  name: string;
}

export interface IStefsLinkModel {
  Email: string;
  Token: string;
  ServerUrl: string;
}

export enum KursEntwicklungsType {
  Kurs = 0,
  Ki = 1,
}

export interface IEntwicklung {
  EntwicklungsTyp: KursEntwicklungsType;
  Kurs: number;
  GradientColor: string;
}

export interface IChartData {
  type: string;
  label: string;
  fill: boolean;
  backgroundColor: string;
  borderColor: string;
  pointBorderColor: string;
  pointBackgroundColor: string;
  data: any[];
  borderWidth: number;
  tension: number;
}

export interface IKurs {
  KursPrediction?: number;
  Wert: string;
  Differenz: number; // eigentlich string
  Wert_zu_Einstieg: number;
  Entwicklung: IEntwicklung[];
  Symbol: string;
  Name: string;
  base_id: number;
  Einstieg: string;
  Anzahl: string;
  Aktualisiert: any;
  HtmlText: string;
  KursType: KursType;
  Liste: number[];
  KBV: number[];
  KCV: number[];
}

export interface IFullTextBase {
  keyword: string;
  // Suchtext
  search: any;
  typnames: string[];
  base_id: number;
}

export interface IFullText extends IFullTextBase {
  searchtype: SearchType;
  description: string;
  gif: any;
}

export interface IUrlLink {
  href: string;
  typ: string;
  self: true;
  name: string;
}

export interface ICryptData {
  id: number;
  encryptedtext: string;
}

export interface ISelectItem {
  id: any;
  name: string;
}

export interface IMediaConvert {
  media: IMedia;
  typ: string;

  base_id: number;
}

export interface IMediaDynamic extends IMedia {
  query: string;
}
export interface IMedia {
  id: string;
  link: string;
  filename: string;
  name: string;
  typ: 'movie' | 'picture' | 'video';
}

export interface IAppControl {
  searchmenuenabled: boolean;
}

export interface Ibirthday {
  gif: string;
  titel: string;
  base_id: number;
}

export interface Iappointment {
  expires?: Date;
  crud: string;
  strdate: string;
  date?: Date;
  titel: string;
  base_id: number;
  gif: string;
  picture: string;
  zeit: string;
  bis?: Date;
  ort: string;
  to: string[];
  ergebnis: string;
  verhalten: string;
}

export interface IAlbum {
  base_id: number;
  gif: string;
  text: string;
  date: Date;
  strdate: string;
  titel: string;
  ort: string;
  medias: IMedia[];
  typ: string;
  bis: Date;
}

export interface IDay {
  id: any; // pseudo

  date: Date;

  shortdate: string;

  initialdate: boolean;

  istoday: boolean;

  strdate: string;

  birthday: string;

  birthdays: Ibirthday[];

  appointments: Iappointment[];

  whatsups: IWhatsup[];

  weekend: boolean;

  holiday: string;

  week: string;

  gif: string;

  base_identifier: string;

  von: string;
  bis: string;
  ort: string;
  zeit: string;

  base_id: number;
}

export interface IFeed {
  subject: string;
  summary: string;
  publishDate: Date;
  categories: string[];
  links: string[];
  title: string;
  image: string;
}

export interface IGrid {
  fields: any;
  items: any;
  msg: string;
}

export interface IPicture {
  base_id: any;
  ort: string;
  datum: any;
  bilder: string[];
  beschreibung: string;
  titel: string;
}

export interface IStrBaseValue {
  base_id: number;

  typname: string;

  fieldname: string;

  id: number;

  inputtype: string;

  valuetyp: string;

  strvalue: string;

  memovalue: string;

  base_identifier: string;

  gif: string;
  sort: number;

  verdate: Date;
}

export interface IRef {
  id: number;
  ref: any;
}

export interface IStrDetailValue extends IStrValue {
  // /filter too search
  filter: string;
  // Änderung
  crud: string;
  verdate: string;
  kategorie: string;
  page: number;
  pagesection: number;
  gif: string;
  // relations: IRelationBaseValue[];
}

export interface IRelation {
  baseid: number;
  iscomplete: boolean;
  name: string;
  typname: string;
  email: string;
}

export interface IRelationBaseValue {
  base_id: number;

  value_id: number;

  child_base_id: number;

  count: number;

  child_base_identifier: string;

  gif: string;
}

export interface IUrllink {
  href: string;

  typ: string;

  self: string;

  name: string;

  showconveniencebuttons: boolean;
}

export interface IParentValue {
  base_id: number;

  value_id: number;

  base_identifier: string;
}

export interface fieldnamedefintion {
  allowdeleting: boolean;
  allowdublicates: boolean;
  allownulls: boolean;
  defaultvalue: string;
  defaultvaluetyp: string;
  enablememo: boolean;
  fieldname: string;
  fieldlabel: string;
  forcenewvalue: boolean;
  id: number;
  inputtype: string;
  IsBaseField: boolean;
  listvalues: string;
  sort?: number;
  tooltip: string;
  typname: string;
  valuetyp: string;
  visibility: string;
  joinTable: string;
}

export interface IBaseValue {
  base_id: number;
  fieldname: string;
  typname: string;
}
export interface INotificationAction {
  title?: string;
  body?: string;
  data?: Record<string, unknown>;
}
export interface IStrValue {
  token: string;

  base_id: number;

  typname: string;

  parent: IParentValue;

  child_base_id?: number;

  fieldname: string;

  fieldlabel?: string;
  // / <summary>
  // / id der tbl_values
  // / </summary>

  id: number;

  inputtype: string;

  valuetyp: string;

  strvalue: string;

  memovalue: string;

  base_identifier: string;

  error: string;

  warning: string;

  listvalues: string;

  tooltip: string;

  visibility: string;

  html: string;
}

export enum SignalConnectionState {
  Connected,
  Notconnected,
  Initialise,
}

export interface INav {
  base_id: number;
  title: string;
  modus: string;
  typ: string;
}

export interface IToken {
  token: string;
}

export interface IReportOutput extends IOutput {
  array: any[];
  columns: string[];
}

export interface IOutput {
  label: string;
  link: string;
  error: string;
}

export interface IChatGroup {
  base_id: number;
  text: string;
  name: string;
  gif: string;
}

export interface IEmail {
  name: string;
  email: string;
  gif: string;
  emailname: string;
  base_id: number;
}

export interface ISrchValue {
  strvalue: string;
  typenames: string[];
  top?: number;
  smallerthanbaseid?: number;
  memo: boolean;
  searchtype: SearchType;
}

export interface IBaseObjectResult extends IBaseResult {
  result: string;
}

export interface IBaseResult {
  error: string;
  message: string;
}

export interface IResult {
  base_id: number;
}

export interface IEncrypt {
  base_id: number;
  key: string;
}

export class Einstellungen {
  horizental: boolean = false;
  fetchmode: number = 1;
}

export interface IUser {
  token: string;
  base_id: number;
  email: string;
  name: string;
  allowdeleting: boolean;
  datascheme: string;
  base_id_einstellungen: number;
}

export class ErrorReponse {
  public status: any;
  public statusText: any;
}

export interface IUpdateValueModel {
  value_id: number;
  txtvalue: string;
}
export interface IInfo {
  id: number;
  msg: string;
  error: any;
  type: InfoType;
  loading: boolean;
  link: string;
  styleColor?: string;
  strdate?: string;
}

export interface ISendWhatsup {
  oldWhatsup: IWhatsup;
  newWhatsup: IWhatsup;
  trysendemail: boolean;
}

export interface IKursPrediction {
  Kurs: number;
  ISIN: string;
}

export type ITopNew = IWhatsup;

export interface IWhatsup {
  Date: any;
  Id: number;
  To: string;
  From: string;
  FromName: string;
  Titel: string;
  Text: string;
  Bild: string;
  Url: string;
  Verdate: Date;
  crud: string;
  Expired: Date;
  Gif: string;
  // typename oder mail etc
  Typ: string;
}

export interface ILoginparam {
  email: any;
  info: any;
  psw: any;
}

export interface IStoreState {
  version: string;
  user: IUser;
  info: IInfo;
  whatsups: IWhatsup[];
  // errorResponse (context: any, params: any): void;
}
