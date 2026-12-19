<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div class="row text-amber-9" v-if="model.error != undefined && model.error.length > 0">
    {{ model.error }}
  </div>

  <transition name="fade" enter-active-class="animated bounceInLeft" leave-active-class="animated bounceOutRight">
    <div @keydown.esc="showthisAction = false" v-if="showthisAction" class="q-gutter-y-xs q-ma-xs  ">
      <div class="bg-lime-3   q-pa-xs row" outlined id="row">


        <q-btn class="bg-blue-1 q-mr-md" @click="showthisAction = false">
          <q-icon name="close"></q-icon>
        </q-btn>
        <span v-if="readonlyText" class=" col text-green-9"> {{ readonlyText }} </span>
        <div class=" row col-6 bg-amber-1 text-blue-8" v-if="loginViewModel.AllowSaveEnccryptCode() &&
          IsSecureText() && encryptcode.key != undefined">
          <div class="col-4-lg-lg col-md-6  col-sm-8 col-xs-auto ">
            <q-input class="" v-model="valuedecryptcode" :id="'secure' + thismodel.id.toString()"
              autocomplete="new-password"
              :type="showpswText ? 'text' : 'password'" label="Kennung">
              <template v-slot:append>
                <q-btn class="bg-white-1 q-mr-xs" rounded @click="showpswText = !showpswText" size="0.75rem"
                  v-model="showpswText">
                  <q-icon :name="'help_outline'"></q-icon>
                </q-btn>
              </template>
            </q-input>
          </div>
          <div class="col-4-lg col-md-6  col-sm-8 col-xs-auto q-pt-md q-pl-md  ">
            <q-btn class="text-amber-10 " @click="decrypt()" size="0.75rem" rounded>Entschlüsseln</q-btn>
          </div>

        </div>

        <q-btn v-if="isLocation()" @click="getLocation(thismodel)"
          class="col-4-lg col-md-6  col-sm-8 col-xs-auto blue-4 bg-white" rounded outline>Hier sind wir
          ...</q-btn>

        <q-btn v-if="isInnerLink()" @click="gotoInnerLink()" class="col-2-lg col-md-4  col-sm-6 bg-white text-green-7"
          outline rounded>Gehe zu
          ...</q-btn>

        <q-btn v-if="isValidEmail()" @click="gotoEmailLink()" class="col-2-lg col-md-4  col-sm-6 bg-white text-green-7"
          outline rounded>Gehe zu
          Adresse ...</q-btn>

        <q-btn v-if="urllink && urllink.name" @click="gotoUrllink()"
          class="col-4-lg col-md-6  col-sm-8 col-xs-auto text-blue-5 bg-white" outline rounded>{{
            urllink.name }}</q-btn>

        <q-btn v-if="canSendtoOutlook()" @click="sendinvitaion()"
          class="col-4-lg col-md-6  col-sm-8 col-xs-auto text-blue-7 bg-white" outline rounded>an
          Mail-Kalender..</q-btn>

        <q-btn v-if="canAntowrt()" @click="sendAntwort()" class="col-2-lg col-md-4  col-sm-6 text-green-7 bg-white"
          outline rounded>Antworten</q-btn>

        <q-btn v-if="canSendNachricht()" @click="sendNachricht()"
          class="col-2-lg col-md-4  col-sm-6 text-blue-7 bg-white" outline rounded>Nachricht..</q-btn>

        <q-btn v-if="canFullscreen()" @click="openFullscreen()"
          class="bg-white text-blue-7 col-1-lg col-md-1 col-sm-1 q-mr-xs" outline rounded icon="open_in_full">
          <q-tooltip>nur Feld anzeigen</q-tooltip>
        </q-btn>

        <q-btn v-if="canCopyMemoValue()" @click="copyMemoValue()"
          class="bg-white text-green-7 col-1-lg col-md-1 col-sm-1 q-mr-xs" outline rounded icon="content_copy">
          <q-tooltip>Text kopieren</q-tooltip>
        </q-btn>

        <!--       <q-btn
          class="q-ml-md"
          v-if="canGroesser()"
          @click="groesser()"
          color="blue-4"
              outline
              >Größer</q-btn
            > -->

        <DeleteButton class="col-4-lg col-md-6  col-sm-8 col-xs-auto " v-if="canDelete()" functionName="deletevalue"
          :model="model"></DeleteButton>

        <q-uploader class="col-2-lg col-md-4  q-pa-xs" v-if="isFile()" left @uploaded="uploaded" :url="uploadaction()"
          @failed="onFailed" @rejected="onRejected" :accept="acceptable()" :headers="[
            { name: 'base_id', value: model.base_id.toString() },
            { name: 'id', value: model.id.toString() },
            {
              name: 'token',
              value: token,
            },
          ]" v-model="files" label="Dateien auswählen..." filled multiple append>
        </q-uploader>

        <ConfirmActionButton class="col-6-lg col-md-8  col-sm-12 col-xs-auto  "
          v-if="isValidEmail() == true && canSendLink() == true" @doAction="doLinkAction"
          :actionLabel="'Link auf StefApp schicken '" :functionName="'sendLink'" :model="thismodel">
        </ConfirmActionButton>



        <div v-if="canExpand" class="col ">
          <q-btn flat round icon="more_vert" v-model="expand" @click="expand = !expand"
            class="bg-blue-1 float-right q-mr-xs" />
        </div>

      </div>

      <div v-if="info && info.msg" class="bg-grey-2">
        <div v-if="info.error != undefined">
          <div class="row bg-amber-5">
            <div class="col-4-lg col-md-6  col-sm-8 col-xs-auto ">{{ info.msg }}</div>
            <div class="col-4-lg col-md-6  col-sm-8 col-xs-auto ">
              <div v-if="info.error.length > 0">
                {{ info.error }}
              </div>
            </div>
            <div class="col-4-lg col-md-6  col-sm-8 col-xs-auto "></div>
          </div>
        </div>

      </div>

      <div class="bg-blue-1 " outlined id="medias" v-if="expand && medias && IsAudio()">
        <q-expansion-item style="width: 100%" append label="Sprchnachrichten..." v-model="expandMedias"
          :id="'collapsepic-' + model.id.toString()">
          <div class="q-pa-xs row col-12" v-bind:key="file.link" v-for="file in medias.filter(
            (t: any) => t.typ && t.typ.toLowerCase() == 'audio')">

            <div class="col-4 col-4-lg col-md-6  col-sm-8 col-xs-auto ">
              <audio controls>
                <source :src="getAudio(file)" type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            </div>

            <div class="col-4-lg col-md-6  col-sm-8 col-xs-auto ">
              <q-btn class="bg-amber-6" rounded outline @click="fileloeschen = file.link">Löschen
              </q-btn>
              <div class="row" v-if="fileloeschen && fileloeschen === file.link">
                <div class="row">
                  <q-btn @click="fileloeschen = ''" class="bg-blue-7" rounded transition="fade">Abbrechen
                  </q-btn>
                </div>
                <div class="row">
                  <q-btn style="margin-left: 6px" rounded @click="
                    convert(thismodel.base_id, file, 'löschen');
                  loeschen = '';
                  " outline>{{ loeschen ? 'Jetzt löschen' : 'Löschen' }}</q-btn>
                </div>
              </div>
            </div>
          </div>
        </q-expansion-item>
      </div>
      <div class="bg-blue-1 " outlined id="medias" v-if="expand && medias && isPicture()">
        <q-expansion-item style="width: 100%" append label="Bilder..." v-model="expandMedias"
          :id="'collapsepic-' + model.id.toString()">
          <div class="q-pa-xs row col-12" v-bind:key="file.link" v-for="file in medias.filter(
            (t: any) => t.typ && t.typ.toLowerCase() == 'picture')">

            <div class="col-4 col-4-lg col-md-6  col-sm-8 col-xs-auto ">
              <q-img async aspect-ratio="1.7" max-width="100" contain :src="getPicture(file)"></q-img>
            </div>
            <div class="col-4-lg col-md-6  col-sm-8 col-xs-auto ">
              <q-btn class="bg-green-2 text-black" @click="convert(thismodel.base_id, file, 'drehen')"
                rounded>&curarr;</q-btn>
            </div>
            <div class="col-4-lg col-md-6  col-sm-8 col-xs-auto ">
              <q-btn class="bg-amber-6" rounded outline @click="fileloeschen = file.link">Löschen
              </q-btn>
              <div class="row" v-if="fileloeschen && fileloeschen === file.link">
                <div class="row">
                  <q-btn @click="fileloeschen = ''" class="bg-blue-7" rounded transition="fade">Abbrechen
                  </q-btn>
                </div>
                <div class="row">
                  <q-btn style="margin-left: 6px" rounded @click="
                    convert(thismodel.base_id, file, 'löschen');
                  loeschen = '';
                  " outline>{{ loeschen ? 'Jetzt löschen' : 'Löschen' }}</q-btn>
                </div>
              </div>
            </div>
          </div>
        </q-expansion-item>

      </div>

    </div>

  </transition>
</template>

<script lang="ts">
import {
  IStrDetailValue,
  IInfo,
  IUrllink,
  IBaseResult,
  IBaseObjectResult,
  IEncrypt,
  ICryptData,
  IMedia,
  IMediaConvert,
  IMediaDynamic,
  ISrchValue,
  IStrValue,
  IStefsLinkModel,
  IWhatsup,
} from '../../Services/Interfaces';

import { InfoType, CrudType, SearchType } from '../../Services/enums';
import {
  globalUpdateDetailService,
  globalInfoActionService,
  globalInfoService,
  globalUpdateMediaService,
} from '../../Services/GlobalService';
import router from '../../router';
import store from 'src/store/store';
import DeleteButton from '../Controls/DeleteButton.vue';
import { dataService } from '../../Services/DataServices';
import ConfirmActionButton from '../Controls/ConfirmActionButton.vue';
import { defineComponent, inject, ref, reactive } from 'vue';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { isFile } from '@babel/types';
import { info } from 'console';
import BaseSubComponentService from './BaseSubComponentService';
import MediaService from 'src/Services/MediaService';
import { MessageSendType } from '../Message.vue';
import LoginViewModel from 'src/Services/LoginViewModel';

export default defineComponent({
  name: 'ActionComponent',
  components: { DeleteButton, ConfirmActionButton },
  emits: ['onModelChanged', 'labelsize'],
  setup(props) {
    const cryptojs = inject('cryptojs') as any;
    const mediaservice = inject('MediaService') as MediaService;
    const baseCompService = inject(
      'BaseSubComponentService',
    ) as BaseSubComponentService;

    const thismodel = ref({ ...props.model });
    const showpswText = ref(false);

    const showthisAction = ref(false);
    const linkadd = ref(<IMediaDynamic>{});

    const info = ref(<IInfo>{});
    const encryptcode = ref(<IEncrypt>{});

    const token = '';
    const valuedecryptcode = ref('');

    const urllink = ref(<any>{});
    const files = ref(<any>{});
    const loeschen = ref('');
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    return {
      destroy$: new Subject<boolean>(),
      loginViewModel,
      expandMedias: ref(true),
      mediaservice,
      thismodel,
      showthisAction,
      linkadd,
      info,
      encryptcode,
      token,
      valuedecryptcode,
      urllink,
      files,
      loeschen,
      baseCompService,
      showpswText,
      expand: ref(false),
      fileloeschen: ref(''),
      cryptojs,
    };
  },
  computed: {
    medias() {
      return store.getters.medias[this.model.base_id] == undefined ? [] : store.getters.medias[this.model.base_id];
    },
    readonlyText(): any {
      return (this.thismodel != undefined && this.thismodel.visibility != undefined && this.thismodel.visibility.toLowerCase() == "readonly") ? this.thismodel.tooltip : undefined;
    },
    canExpand() {
      return this.isPicture() || this.IsAudio();
    }
  },
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
  },
  methods: {
    convert(base_id: number, media: IMedia, typ: string) {
      this.mediaservice.convert(base_id, media, typ).then((f) => {
        if (f != undefined) {
          store.dispatch('medias', []);
          this.mediaservice.loadMedias(base_id);

        }
        this.loeschen = '';
      });
    },
    uploaded(info: any) {
      this.mediaservice.loadMedias(this.model.base_id);
      this.$emit('onModelChanged', this.thismodel);
    },

    onFailed(info: any) {
      globalInfoService.sendMessage(<IInfo>{
        msg: 'Fehler beim Übertragen',
        type: InfoType.error,
        error: info
      });
    },
    onRejected(rejectedEntries: any) {
      globalInfoService.sendMessage(<IInfo>{
        msg: rejectedEntries.length + ' nicht übertragen',
        type: InfoType.error,
        error: null,
      });
    },
    getPicture(item: IMedia): string {
      try {
        return (
          item.link +
          (this.linkadd != undefined &&
            this.linkadd.id == item.id &&
            this.linkadd.query != undefined
            ? this.linkadd.query
            : '')
        );
      } catch (e) {
        return item.link;
      }
    },

    getAudio(item: IMedia): string {
      try {
        return (
          item.link +
          (this.linkadd != undefined &&
            this.linkadd.id == item.id &&
            this.linkadd.query != undefined
            ? this.linkadd.query
            : '')
        );
      } catch (e) {
        return item.link;
      }
    },

    doLinkAction(): void {
      dataService.InitbyToken(store.getters.user.token);
      var url = 'Service/getSteflink/' + this.thismodel.base_id;
      dataService.get<IStefsLinkModel>(url).then(
        (g) => {
          var wh = <IWhatsup>{};
          wh.Id = -1;
          wh.To = g.Email;
          wh.From = 'stefhorst@hotmail.com';
          wh.Text =
            "Hi, Hier gehts zur Webseite <a href='" +
            window.location.origin +
            '/#/login/?token=' +
            g.Token +
            "'>Link zu Stefs Webseite </> ";
          wh.Titel = 'Hier gehts zu Stefs Seite mit Anmeldung';
          dataService
            .post<IWhatsup, IBaseResult>('Service/sendmail', <IWhatsup>wh)
            .then((d) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Versand an ' + g.Email,
                error: d.error,
                type: InfoType.finished,
              });
            })
            .catch((ex) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Link Senden ging wohl nicht... schade',
                error: ex,
                type: InfoType.error,
              });
            });
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Fehler beim  Senden eines  Stef Links',
            error: e,
          });
        },
      );
    },
    uploadaction(): string {
      return dataService.baseurl + 'service/upload';
    },

    // https://stackoverflow.com/questions/19094547/aes-encryption-in-c-sharp-and-decryption-in-cryptojs
    decrypt(): void {
      if (!this.encryptcode) return;

      var encryptedtext = dataService.Encrypt(
        this.cryptojs,
        this.encryptcode.key,
        this.valuedecryptcode,
      );

      var url = 'Service/GetSecureValue';
      dataService
        .post<ICryptData, IBaseObjectResult>(url, <ICryptData>{
          id: this.thismodel.id,
          encryptedtext: encryptedtext,
        })
        .then((result) => {
          if (result.error) {
            globalInfoService.sendMessage(<IInfo>{
              msg: result.message,
              error: result.error,
            });
          } else {
            this.thismodel.strvalue = result.result;
            this.$emit('onModelChanged', this.thismodel);
          }
        })
        .catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Wert konnte nicht ermittelt werden ?',
            error: e,
          });
        })
        .catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Da ging aber etwas schief...Code falsch ?',
            error: e,
          });
        });
    },

    IsSecureText(): boolean {
      if (this.thismodel.valuetyp == undefined) return false;
      return this.thismodel.valuetyp.toLowerCase() == 'secure';
    },

    isPicture(): boolean {
      return this.thismodel.valuetyp.toLowerCase() == 'picture';
    },

    IsAudio(): boolean {
      return this.thismodel.valuetyp.toLowerCase() == 'audio';
    },

    extensions(): string {
      if (this.thismodel.valuetyp.toLowerCase() == 'picture') {
        return 'gif,jpg,jpeg,png, ';
      } else if (this.thismodel.valuetyp.toLowerCase() == 'movie') {
        return 'mp4,avi, ';
      } else if (this.thismodel.valuetyp.toLowerCase() == 'audio') {
        return 'mp3,m4a,wav, ';
      } else {
        return 'pdf,docx,xlsx,odt,ods, ';
      }
    },

    acceptable(): string {
      if (this.thismodel.valuetyp.toLowerCase() == 'picture') {
        return this.extensions() + 'image/*';
      } else if (this.thismodel.valuetyp.toLowerCase() == 'movie') {
        return this.extensions() + 'video/*';
      } else if (this.thismodel.valuetyp.toLowerCase() == 'audio') {
        return this.extensions() + 'audio/*';
      } else {
        return this.extensions() + 'application/*';
      }
    },

    canAntowrt(): boolean {
      if (!this.thismodel.strvalue) return false;
      if (this.thismodel.fieldname.toLowerCase() != 'from') return false;
      if (this.thismodel.inputtype == undefined) return false;
      if (
        this.thismodel.inputtype == undefined ||
        this.thismodel.inputtype.toLowerCase() != 'email'
      )
        return false;
      return true;
    },


    canSendNachricht(): boolean {
      if (!this.thismodel.strvalue) return false;
      if (this.thismodel.inputtype == undefined) return false;
      if (
        this.thismodel.inputtype == undefined ||
        this.thismodel.inputtype.toLowerCase() != 'email'
      )
        return false;
      return true;
    },

    sendAntwort(): void {
      router
        .push({
          path: '/chatting/list',
          query: { email: this.thismodel.strvalue, oldmodelbaseid: this.thismodel.base_id, messageType: MessageSendType.Answer },
        })
        .then((f) => {
          //
        });
    },
    sendNachricht(): void {
      router
        .push({
          path: '/chatting/list',
          query: { email: this.thismodel.strvalue },
        })
        .then((f) => {
          //
        });
    },

    canSendLink(): boolean {
      if (
        store == undefined ||
        store.getters.user == undefined ||
        store.getters.user.email == undefined
      )
        return false;
      if (this.thismodel.typname == undefined) return false;
      if (this.thismodel.typname.toLowerCase() != 'adresse') return false;
      var result =
        store.getters.user.email.toLowerCase() == 'stefhorst@hotmail.com';
      return result;
    },

    canGroesser(): boolean {
      return (
        this.thismodel != undefined &&
        this.thismodel.inputtype != undefined &&
        this.thismodel.inputtype.toLocaleLowerCase() == 'textarea'
      );
    },

    canFullscreen(): boolean {
      const valueType = this.thismodel?.valuetyp?.toLowerCase();
      const inputType = this.thismodel?.inputtype?.toLowerCase();
      return valueType === 'relation' ||
        (valueType === 'string' && (inputType === 'chips' || inputType === 'textarea'));
    },

    canCopyMemoValue(): boolean {
      const valueType = this.thismodel?.valuetyp?.toLowerCase();
      const inputType = this.thismodel?.inputtype?.toLowerCase();
      return (valueType === 'feed' || inputType === 'chips' || inputType === 'textarea') &&
        typeof this.thismodel?.memovalue === 'string' &&
        this.thismodel.memovalue.length > 0;
    },

    copyMemoValue(): void {
      if (!this.canCopyMemoValue()) return;

      const text = this.thismodel.memovalue;
      const copied = () => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Text in Zwischenablage kopiert',
          type: InfoType.finished,
          error: null,
        });
      };
      const failed = (e: any) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Text konnte nicht kopiert werden',
          type: InfoType.error,
          error: e,
        });
      };

      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(copied).catch(failed);
        return;
      }

      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        const isCopied = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (isCopied) {
          copied();
        } else {
          failed('Copy command failed');
        }
      } catch (e) {
        failed(e);
      }
    },

    openFullscreen(): void {
      router.push({
        path: '/fullscreen/' + this.thismodel.base_id + '/' + this.thismodel.id + '/' + this.thismodel.inputtype,
      });
    },

    groesser(): void {
      this.$emit('labelsize', { rows: 2, cols: 0 });
    },

    inputFilter(newFile: any, oldFile: any, prevent: any): any {
      if (newFile && oldFile && !newFile.active && oldFile.active) {
        // 获得相应数据
        console.log('response', newFile.response);
        if (newFile.xhr) {
          //  获得响应状态码
          console.log('status', newFile.xhr.status);
        }
      }

      if (newFile && !oldFile) {
        // Before adding a file
        // 添加文件前
        // Filter system files or hide files
        // 过滤系统文件 和隐藏文件
        if (/(\/|^)(Thumbs\.db|desktop\.ini|\..+)$/.test(newFile.name)) {
          return prevent();
        }
        // Filter php html js file
        // 过滤 php html js 文件
        if (/\.(php5?|html?|jsx?)$/i.test(newFile.name)) {
          return prevent();
        }
      }
    },

    inputFile(newFile: any, oldFile: any): any {
      if (newFile && !oldFile) {
        // add
      }
      if (newFile && oldFile) {
        // Upload progress
        if (newFile.progress !== oldFile.progress) {
          console.log('progress', newFile.progress, newFile);
        }

        // Upload error
        if (newFile.error !== oldFile.error) {
          newFile.error = 'Error';
          console.log('error', newFile.error, newFile);
        }

        // Uploaded successfully
        if (newFile.success !== oldFile.success) {
          if (newFile.progress >= 100) {
            newFile.error = 'delivered';
          }
          console.log('success', newFile.success, newFile);
        }
      }
      if (!newFile && oldFile) {
        // remove
      }
    },

    gotoUrllink() {
      if (this.urllink) {
        if (this.urllink.typ == 'diashow') {
          router.push('/gallery/' + this.thismodel.base_id);
        } else {
          window.open(
            this.urllink.href,
            this.urllink.self ? '_self' : '_blank',
            'noreferrer',
          );
        }
      }
    },
    canDelete(): boolean {
      if (this.thismodel == undefined) return false;
      if (this.thismodel.visibility != undefined && this.thismodel.visibility.toLowerCase() == 'readonly') return false;
      return this.thismodel.crud == CrudType.update ||
        this.thismodel.crud == CrudType.updatestrvalue ||
        this.thismodel.crud == CrudType.updatememovalue
        ? true
        : false;
    },

    isFile(): boolean {
      if (this.thismodel.valuetyp == undefined) return false;
      return (
        this.thismodel.valuetyp.toLowerCase() == 'picture' ||
        this.thismodel.valuetyp.toLowerCase() == 'file' ||
        this.thismodel.valuetyp.toLowerCase() == 'movie' ||
        this.thismodel.valuetyp.toLowerCase() == 'audio'
      );
    },

    gotoEmailLink(): void {
      var p = <ISrchValue>{
        searchtype: SearchType.unbekannt,
        strvalue: this.thismodel.strvalue,
        typenames: ['Adresse'],
        memo: false,
        top: 1,
      };

      var user = store.getters.user;
      dataService.InitbyToken(user.token);
      dataService
        .post<ISrchValue, IStrValue[]>('Service/GetValues', p)
        .then((g) => {
          if (g.length > 0) {
            router.push('/dyn/' + g[0].base_id + '/update/' + g[0].typname);
          } else {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Adresse nicht gefunden für ' + this.thismodel.strvalue,
              type: InfoType.warning,
              error: null,
            });
          }
        })
        .catch((ex) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Adresse nach email holen',
            type: InfoType.debug,
            error: ex,
          });
        });
    },

    gotoInnerLink(): void {
      router.push(
        '/dyn/' +
        this.thismodel.child_base_id +
        '/update/' +
        this.thismodel.typname,
      );
    },

    getLocation(model: IStrDetailValue): void {
      if (!model) return;
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            var lat = position.coords.latitude;
            var long = position.coords.longitude;
            model.crud = CrudType.updatestrvalue;
            model.strvalue = lat + ', ' + long;
            model.memovalue = lat + ', ' + long;
            this.thismodel = model;
            globalUpdateDetailService.sendMessage(model);
          },
          (e) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Geolocation Fehler ',
              error: `${e.toString()}`,
              type: InfoType.debug,
            });
          },
        );
      } else {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Geolocation geht nicht ',
          error: 'wird nicht unterstützt',
          type: InfoType.error,
        });
      }
    },

    isLocation(): boolean {
      return (
        this.thismodel.fieldname.toLowerCase() == 'ort' &&
        !this.thismodel.strvalue
      );
    },
    isInnerLink(): boolean {
      return (
        this.thismodel.valuetyp != undefined &&
        this.thismodel.valuetyp.toLowerCase() === 'innerlink'
      );
    },

    canSendtoOutlook(): boolean {
      if (store.getters.user.email?.toLowerCase() != 'stefhorst@hotmail.com')
        return false;
      return (
        this.thismodel.inputtype != undefined &&
        this.thismodel.inputtype.toLowerCase() == 'email' &&
        this.thismodel.typname.toLowerCase() == 'termine'
      );
    },
    isValidEmail(): boolean {
      if (
        this.thismodel.strvalue &&
        this.thismodel.strvalue.length > 0 &&
        this.thismodel.strvalue.toLowerCase() ==
        store.getters.user.email.toLowerCase()
      )
        return false;
      return (
        (this.thismodel.inputtype != undefined &&
          this.thismodel.inputtype.toLowerCase() == 'email') ||
        (this.thismodel.valuetyp != undefined &&
          this.thismodel.valuetyp.toLowerCase() == 'email') ||
        this.thismodel.fieldname.toLowerCase() == 'email' ||
        (this.thismodel.strvalue.length > 0 &&
          store.getters.user.email &&
          (this.thismodel.fieldname.toLowerCase() == 'to' ||
            this.thismodel.fieldname.toLowerCase() == 'from'))
      );
    },

    isTel(): boolean {
      return (
        this.thismodel.valuetyp != undefined &&
        this.thismodel.inputtype.toLowerCase() == 'tel'
      );
    },
    sendinvitaion() {
      dataService.InitbyToken(store.getters.user.token);
      var url =
        'Service/sendinvitation/' +
        this.thismodel.base_id +
        '/' +
        this.thismodel.strvalue;
      dataService.get<IBaseResult>(url).then(
        (g) => {
          if (g.error) {
            globalInfoService.sendMessage(<IInfo>{
              type: InfoType.error,
              msg: 'Termin als Mail senden .. ' + this.thismodel.strvalue,
              error: g.error,
            });
          } else {
            globalInfoService.sendMessage(<IInfo>{
              msg: g.message + '  -> ' + this.thismodel.strvalue,
              type: InfoType.info,
            });
            this.showthisAction = false;
          }
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Termin als Mail  senden...',
            error: e,
          });
        },
      );
    },
    loadMedias(): void {
      this.mediaservice.loadMedias(this.thismodel.base_id);
    },
  },

  mounted() {
    this.token = store.getters.user.token;
    if (this.IsSecureText()) {
      var user = store.getters.user;
      dataService
        .GetEncryptCode(user.base_id)
        .then((g) => {
          this.encryptcode = g;
        })
        .catch((ex) => {
          this.thismodel.visibility = 'hidden';
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Unmöglich sichere Daten zu holen',
            type: InfoType.debug,
            error: ex,
          });
        });
    } else if (this.isFile()) {
      this.$emit('onModelChanged', this.thismodel);
    }
  },

  watch: {
    expandMedias(value) {
      if (
        value == true &&
        (this.medias == undefined || this.medias.length == 0)
      ) {
        this.loadMedias();
      }
    },

    showAction(value) {
      if (value == undefined) return;
      this.showthisAction = value;
      dataService.InitbyToken(store.getters.user.token);
      var urlfieldnames = 'Service/GetUrlLink/' + this.thismodel.id;
      dataService
        .get<IUrllink>(urlfieldnames)
        .then((f) => {
          this.urllink = f;
        })
        .catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Link aufbauen geht nicht...',
            error: e,
          });
        });
    },
  },

  unmounted(): void {
    this.destroy$.next(true);
    this.destroy$.complete();
  },

  created(): void {
    globalInfoActionService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((g) => {
      if (g.id == this.thismodel.id) {
        this.info = g;
      }
    });

    globalUpdateDetailService.getMessage().pipe(takeUntil(this.destroy$)).subscribe(data => {
      if (data && data.id && this.thismodel.id == data.id) {
        this.thismodel = data;
      }
    })
  },
});
</script>
