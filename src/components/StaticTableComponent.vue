<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable -->

<template>
  <div class="q-pa-xs">
    <Titel :title="title"></Titel>
    <div v-for="field in fields" :key="field.id">
      <div class="row justify-end" v-if="baseCompService.canShow(field)">
        <div class="col-2" v-if="baseCompService.hasAction(field, modus)">
          <q-avatar @click="setcanAction(field)" v-if="modus != 'noedit'" v-bind:class="classAction[field.id]"
            @mouseover="              classAction[field.id] = 'q-mr-md float-right bg-light-green-6 '"
            @mouseleave="classAction[field.id] = defaultClassAction">
            <q-img v-if="modus != 'noedit'" height="1.2rem" width="1.2rem" rounded loading="lazy"
              :src="baseCompService.loadActionImage()" />
            <q-tooltip v-if="field.tooltip">
              {{ field.tooltip }}
            </q-tooltip>
          </q-avatar>
        </div>
        <div class="col">
          <component :key="field.id" :is="getComponentType(field)" :model="field" :modus="modus"
            :showAction="canAction[field.id]" @onModelChanged="onModelChanged" @childRefs="addRefs">
          </component>
        </div>
      </div>
      <ActionComponent v-bind:key="'action' + field.id.toString()" :showAction="canAction[field.id]" :model="field"
        @onModelChanged="onModelChanged" />
    </div>

    <q-bar class="bg-grey-2" v-if="!modus || modus != 'noedit'">
      <q-btn v-if="modus && modus.toLowerCase() === 'create'" class="bg-green-2 text-blue" :disabled="!canSave()"
        v-on:click="save()" rounded>Speichern</q-btn>


      <q-space />
      <q-btn class="bg-white text-green-8 float-right" outline rounded @click="newItem()">Neu</q-btn>
      <DeleteButton v-if="canDelete()" :functionName="'deletebase'" :model="basemodel"></DeleteButton>
    </q-bar>
  </div>
</template>

<script lang="ts">
import { dataService } from '../Services/DataServices';
import Titel from 'src/components/Titel.vue';
import TextComponent from 'src/components/Base/TextComponent.vue';
import ActionComponent from 'src/components/Base/ActionComponent.vue';
import CheckBoxComponent from 'src/components/Base/CheckBoxComponent.vue';
import EmailComponent from 'src/components/Base/EmailComponent.vue';

import {
  IStrDetailValue,
  IInfo,
  IParentValue,
  IBaseResult,
  IUpdateValueModel,
  ICryptData,
  IRef,
  fieldnamedefintion,
} from '../Services/Interfaces';
import {
  globalInfoActionService,
  globalInfoService,
  globalUpdateDetailService,
} from '../Services/GlobalService';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { CrudType, InfoType } from '../Services/enums';
import store from 'src/store/store';
import {
  defineAsyncComponent,
  defineComponent,
  inject,
  reactive,
  ref,
} from 'vue';
import LoginViewModel from 'src/Services/LoginViewModel';
import DeleteButton from './Controls/DeleteButton.vue';
import BaseSubComponentService from './Base/BaseSubComponentService';
import router from 'src/router';
import { debounceTime } from 'rxjs/operators';

export default defineComponent({
  name: 'StaticTableComponent',
  components: {
    Titel,
    TextComponent,
    SelectForeignKeyComponent: defineAsyncComponent(
      () => import('src/components/Base/SelectForeignKeyComponent.vue'),
    ),
    NumberComponent: defineAsyncComponent(
      () => import('src/components/Base/NumberComponent.vue'),
    ),
    PictureComponent: defineAsyncComponent(
      () => import('src/components/Base/PictureComponent.vue'),
    ),
    DateComponent: defineAsyncComponent(
      () => import('src/components/Base/DateComponent.vue'),
    ),
    RelationComponent: defineAsyncComponent(
      () => import('src/components/Base/RelationComponent.vue'),
    ),
    MovieComponent: defineAsyncComponent(
      () => import('src/components/Base/MovieComponent.vue'),
    ),
    FileComponent: defineAsyncComponent(
      () => import('src/components/Base/FileComponent.vue'),
    ),
    AudioComponent: defineAsyncComponent(
      () => import('src/components/Base/AudioComponent.vue'),
    ),
    SelectComponent: defineAsyncComponent(
      () => import('src/components/Base/SelectComponent.vue'),
    ),
    MemoComponent: defineAsyncComponent(
      () => import('src/components/Base/MemoComponent.vue'),
    ),

    ActionComponent: defineAsyncComponent(
      () => import('src/components/Base/ActionComponent.vue'),
    ),

    DeleteButton,
    CheckBoxComponent,
    EmailComponent,
    UriComponent: defineAsyncComponent(
      () => import('src/components/Base/UriComponent.vue'),
    ),
    Feeds: defineAsyncComponent(() => import('src/components/Feeds.vue')),
    IFrameComponent: defineAsyncComponent(
      () => import('src/components/Base/IFrameComponent.vue'),
    ),
    AutoCompleteComponent: defineAsyncComponent(
      () => import('src/components/Base/AutoCompleteComponent.vue'),
    ),
  },
  setup() {
    const baseCompService = inject(
      'BaseSubComponentService',
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const cryptojs = inject('cryptojs') as any;

    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');
    const title = ref('');
    const baseid = ref(-1);
    const fields = ref(new Array<IStrDetailValue>());
    let destroy$ = new Subject<boolean>();




    const kategorien = ref(new Array<string>());
    const fieldname = ref('');
    const kategorie = ref('');
    const typ = ref('');
    const modus = ref('noedit');
    const cansave = ref(true);
    const childRefs = ref(new Array<IRef>());
    const basemodel = ref(<IStrDetailValue>{});
    const value_id = ref(0);


    const canAction = reactive(<any>{});
    const defaultClassAction = ' q-mr-md float-right ';

    return {
      baseCompService,
      canAction,
      active: ref(true),
      loginViewModel,
      title,
      base_id: baseid,
      fields,
      defaultClassAction,
      destroy$,

      kategorien,
      fieldname,
      kategorie,
      typ,
      modus,
      cansave,
      childRefs,
      basemodel,
      value_id,
      cryptojs,
      classAction: ref<{ [key: number]: string }>({}),
    };
  },
  computed: {},
  unmounted() {
    this.destroy$.next(true);
    this.destroy$.complete();
  },
  methods: {
    newItem(): void {
      router.push('/dyn/0/create/' + this.typ);
    },

    onModelChanged(data: IStrDetailValue): void {
      var id = this.fields.findIndex(
        (i) =>
          (Number(data.id) > 0 && Number(i.id) > 0 && i.id == data.id) ||
          (this.modus == 'create' && i.base_id == data.base_id && i.fieldname == data.fieldname),
      );
      if (id > -1) {
        this.fields[id] = data;
      }
    },
    getcanAction(fld: IStrDetailValue): boolean {
      if (this.canAction[fld.id] == undefined) {
        this.setcanAction(fld);
        return true;
      }
      return this.canAction[fld.id];
    },
    setcanAction(fld: IStrDetailValue): void {
      if (this.modus == 'create') {
        this.canAction[fld.id] = false;
        return;
      }
      if (this.canAction[fld.id] == undefined) {
        this.canAction[fld.id] = true;
        return;
      }
      var res = this.canAction[fld.id] == true ? false : true;
      this.canAction[fld.id] = res;
    },
    /**Impport dynamisches Laden */
    importBaseComponent(name: string) {
      try {
        return () => import('./Base/' + name + '.vue');
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Fehler Laden Komponente',
          error: e,
        });
      }
    },



    //Focus und scroll
    setfocus(thismodel: IStrDetailValue): void {
      try {
        if (!thismodel) return;
        var fd = false;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        this.childRefs.forEach((element: IRef) => {
          if (element.id == thismodel.id && element.ref) {
            if (!fd) {
              this.$nextTick(() => {
                if (this.modus == 'noedit' && element.ref.$el) {
                  element.ref.$el.scrollIntoView(false);
                } else if (!thismodel.strvalue) {
                  element.ref.focus();
                }
              });
              fd = true;
            }
          }
        });
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Focus setzen ',
           type: InfoType.debug,
                  error: e,
        });
      }
    },
    load(fld: string): void {
      this.loginViewModel.GetUser().then((user) => {
        store.dispatch('user', user);

        this.fieldname = '';
        dataService.InitbyToken(user.token);

        if (this.modus.toLowerCase() == 'create') {
          var urlfieldnames = 'Service/GetNewValues/' + this.typ;
          dataService
            .get<IStrDetailValue[]>(urlfieldnames)
            .then(
              (g) => {
                this.title =
                  this.typ +
                  (g[0].parent != undefined &&
                    g[0].parent.base_identifier != undefined &&
                    g[0].parent.base_identifier.length > 0
                    ? ' (' + g[0].parent.base_identifier + ') '
                    : '');
                g.forEach((t) => {
                  this.classAction[t.id] = this.defaultClassAction;
                  t.crud = CrudType.create;
                });
                this.fields = g;
                if (g.length > 0) {
                  this.basemodel = <IStrDetailValue>g[0];
                  this.base_id = this.basemodel.base_id;
                }


              },
              (e) => {
                globalInfoService.sendMessage(<IInfo>{
                  msg: 'Neue Daten laden',
                  error: e,
                });
              },
            )
            .then(() => {
              this.setfocus(this.fields[0]);
            });
        } else {
          var url = 'ServiceTable/GetRowValues/' + this.base_id + "/" + this.typ;

          dataService.InitbyToken(user.token);
          dataService
            .get<IStrDetailValue[]>(url)
            .then(
              (g) => {
                if (g.length > 0) {
                  this.title =
                    g[0].typname +
                    (g[0].parent != undefined &&
                      g[0].parent.base_identifier != undefined &&
                      g[0].parent.base_identifier.length > 0
                      ? ' (' + g[0].parent.base_identifier + ') '
                      : '');
                }

                g.forEach((t) => {
                  this.classAction[t.id] = this.defaultClassAction;
                  t.crud =
                    this.modus == 'noedit' ? CrudType.noedit : CrudType.update;
                });

                this.fields = g;

                if (g.length > 0) {
                  this.basemodel = <IStrDetailValue>g[0];
                }

                var typ = g.length > 0 ? g[0].typname : 'unbekannt';
                this.typ = typ;

              },
              (e) => {
                globalInfoService.sendMessage(<IInfo>{
                  msg: 'Details holen',
                  error: e,
                });
              },
            )
            .then(() => {
              //

            });
        }
      });
    },

    selectKategorie(): void {
      //
    },

    getClassName(): string {
      return 'first';
    },

    addRefs(ref: IRef): void {
      if (ref != undefined) {
        this.childRefs.push(ref);
      }
    },
    canKategorien(): boolean {
      return (
        this.kategorien && this.kategorien.length > 1 && this.modus != 'noedit'
      );
    },



    canDelete(): boolean {
      return this.modus == 'update' || this.modus == 'edit';
    },

    canSave(): boolean {
      return this.cansave == true;
    },

    save(): void {
      this.cansave = false;
      dataService.InitbyToken(store.getters.user.token);
      if (!this.typ) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Typ für Sichern fehlt...',
          error: null,
        });
        return;
      }
      var urlfieldnames = 'Service/InsertValues';
      this.fields.forEach((f) => {
        f.typname = this.typ;
        f.error = ''; // zurück setzn
      });

      if (Number(this.value_id) > 0) {
        var first = this.fields[0];
        first.parent = <IParentValue>{
          base_id: this.base_id,
          value_id: Number(this.value_id),
        };
      }

      dataService.post<any, IStrDetailValue[]>(urlfieldnames, this.fields).then(
        (g) => {
          this.cansave = true;
          if (g.filter((t) => t.error && t.error.length != 0).length == 0) {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'OK...',
              type: InfoType.info,
              error: null,
            });
            this.modus = 'update';
            this.base_id = g[0].base_id;
            this.load('');
          } else {
            g.forEach((f) => {
              if (f.error) {
                globalInfoService.sendMessage(<IInfo>(<unknown>{
                  msg: 'Speicherproblem',
                  type: InfoType.warning,
                  error:
                    'Leider ein Server-Fehler .... bei ' +
                    f.fieldname +
                    ' --> ' +
                    f.error,
                }));
                return;
              }
            });
          }
        },
        (e) => {
          this.cansave = true;
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Sichern ging schief...',
            error: e,
          });
        },
      );
    },

    newField(fieldname: string) {
      dataService.InitbyToken(store.getters.user.token);
      var urlfieldnames = 'TableService/NewField/' + this.base_id + '/' + fieldname;
      dataService.get<any>(urlfieldnames).then(
        () => {
          this.load(fieldname);
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Felder laden ging schief...',
            error: e,
          });
        },
      );
    },

    getComponentType(data: IStrDetailValue): string {
      try {

        if (data.inputtype && data.inputtype.toLowerCase() == 'dropdown' && data.fieldname) {
          return 'SelectForeignKeyComponent';
        } else if (data.valuetyp && data.valuetyp.toLowerCase() == 'number') {
          return 'NumberComponent';
        } else
          if (data.valuetyp && data.valuetyp.toLowerCase() == 'relation') {
            return 'RelationComponent';
          } else if (data.valuetyp && data.valuetyp.toLowerCase() == 'audio') {
            return 'AudioComponent';
          } else if (data.valuetyp && data.valuetyp.toLowerCase() == 'movie') {
            return 'MovieComponent';
          } else if (
            data.inputtype &&
            data.inputtype.toLowerCase() == 'autocomplete'
          ) {
            return 'AutoCompleteComponent';
          } else if (
            (data.valuetyp && data.valuetyp.toLowerCase() === 'checkbox') ||
            ((data.inputtype == undefined ||
              data.inputtype.toLowerCase() != 'email') &&
              data.listvalues &&
              data.listvalues.length > 0)
          ) {
            return 'CheckBoxComponent';
          } else if (
            data.valuetyp &&
            data.valuetyp.toLowerCase() === 'link' &&
            data.memovalue &&
            data.memovalue.length > 0 &&
            data.memovalue.indexOf('iframe') > -1
          ) {
            if (data.crud && data.crud.toLowerCase() == 'update') {
              return 'UriComponent';
            } else {
              return 'IFrameComponent';
            }
          } else if (data.valuetyp && data.valuetyp.toLowerCase() === 'date') {
            return 'DateComponent';
          } else if (data.valuetyp && data.valuetyp.toLowerCase() === 'picture') {
            return 'PictureComponent';
          } else if (data.valuetyp && data.valuetyp.toLowerCase() === 'link') {
            return 'UriComponent';
          } else if (
            data.valuetyp &&
            data.valuetyp.toLowerCase() === 'questionanswer'
          ) {
            return 'TextComponent';
          } else if (
            data.valuetyp &&
            data.valuetyp.toLowerCase() === 'string' &&
            data.inputtype &&
            data.inputtype.toLowerCase() === 'textarea'
          ) {
            return 'MemoComponent';
          } else if (data.valuetyp && data.valuetyp.toLowerCase() === 'feed') {
            return data.crud == 'update' ? 'MemoComponent' : 'Feeds';
          } else if (
            (data.valuetyp && data.valuetyp == 'innerlink') ||
            (data.inputtype && data.inputtype.toLowerCase() === 'select')
          ) {
            return 'SelectComponent';
          } else if (
            (data.valuetyp &&
              data.valuetyp.toLowerCase() === 'string' &&
              data.inputtype &&
              data.inputtype.toLowerCase() === 'email') ||
            data.fieldname && data.fieldname.toLowerCase() == 'to' ||
            data.fieldname && data.fieldname.toLowerCase() == 'from'
          ) {
            return 'EmailComponent';
          } else if (data.valuetyp && data.valuetyp.toLowerCase() == 'file' || (data.fieldname && data.fieldname.toLowerCase() == 'datei')) {
            return 'FileComponent';
          }

        return 'TextComponent';
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          error: e, msg: 'Komponente nicht gefunden', type: InfoType.error
        })
        return 'TextComponent';
      }
    },
  },



  mounted() {
    this.base_id = Number(this.$route.params.base_id);
    this.modus = this.$route.params.modus.toString();
    this.typ = this.$route.params.typ.toString();


    this.load('');
  },

  created() {

    globalUpdateDetailService
      .getMessage()
      .pipe(debounceTime(500), takeUntil(this.destroy$))
      .subscribe((update) => {
        this.onModelChanged(update);

        if (update.crud.toLowerCase() == CrudType.deletebase) {
          dataService.InitbyToken(store.getters.user.token);
          dataService
            .post<any, IBaseResult>('ServiceTAble/DeleteRowValue/', update)
            .then((r) => {
              update.error = r.error;
              globalInfoService.sendMessage(<IInfo>{
                id: update.id,
                msg: 'Entfernt ..',
                type: InfoType.warning,
                error: r.message,
                loading: false,
              });
            })
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Datensatz konnte nicht gelöscht werden ... ',
                error: e,
              });
            });
        } else if (update.crud.toLowerCase() == CrudType.deletevalue) {
          if (update.id < 1) return;

          dataService.InitbyToken(store.getters.user.token);
          dataService
            .get<IBaseResult>('ServiceTAble/DeleteValue/' + update.id)
            .then((r) => {
              update.error = r.error;
              globalInfoActionService.sendMessage(<IInfo>{
                id: update.id,
                msg: 'Löschen..',
                type: InfoType.warning,
                error: r.message,
                loading: false,
              });
            })
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Nicht gelöscht ... ',
                error: e,
              });
            });
        } else if (update.crud.toLowerCase() == CrudType.updatememovalue) {
          if (update.id < 1) return;
          dataService.InitbyToken(store.getters.user.token);
          dataService
            .post<any, IUpdateValueModel>('ServiceTAble/UpdateMemoValue', <
              IUpdateValueModel
              >{
                value_id: update.id,
                txtvalue: update.memovalue,
              })
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Could not update memo,... ',
                error: e,
              });
            });
        } else if (
          update.valuetyp.toLowerCase() == 'secure' &&
          update.crud.toLowerCase() == CrudType.updatestrvalue
        ) {
          if (!update.strvalue) return;
          if (<any>update.strvalue instanceof Date) {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Update des Wertes geht leider nicht ...',
              error: new Error('Es kann kein Datum gespeichert werden'),
            });
          }
          var user = store.getters.user;
          dataService
            .GetEncryptCode(user.base_id)
            .then((code) => {
              dataService.InitbyToken(store.getters.user.token);
              var crypt = dataService.Encrypt(
                this.cryptojs,
                code.key,
                update.strvalue,
              );
              var ec = <ICryptData>{
                id: update.id,
                encryptedtext: crypt,
              };
              dataService
                .post<ICryptData, any>('ServiceTAble/UpdateSecureValue', ec)
                .then((g) => {
                  //
                })
                .catch((e) => {
                  globalInfoService.sendMessage(<IInfo>{
                    msg: 'Update des Wertes geht leider nicht ...',
                    error: e,
                  });
                });
            })
            .catch((ex) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Unmöglich sichere Daten zu speichern',
                error: ex,
              });
            });
        } else if (update.crud.toLowerCase() == CrudType.updatestrvalue) {
          if (update.id < 1) return;

          dataService.InitbyToken(store.getters.user.token);
          dataService
            .post<IStrDetailValue, IBaseResult>(
              'ServiceTable/UpdateStrValue', update
            )
            .then((t) => {
              let idx = this.fields.findIndex((g) => g.id == update.id);
              if (idx > -1) {
                this.fields[idx] = update;
              }
            })
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Update des Wertes geht leider nicht ...',
                error: e,
              });
            });
        } else {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Unbekannte Aktion ' + update.crud,
            type: InfoType.warning,
          });
        }
      });
  },
});
</script>
