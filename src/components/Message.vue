<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<!--showMessage-->
<template>
  <div>
    <transition
      name="fade"
      enter-active-class="animated pulse"
      leave-active-class="animated bounceOutRight"
    >
      <div v-if="thisshowMessage == true">
        <q-card color="#E1F5FE" class="alert-info full-width" :title="label">
          <q-card-section>
            <div v-if="(!simple && !thisoldmodel.Id) || thisoldmodel.Id < 1">
              <EmailComponent :model="strmodel"></EmailComponent>
            </div>
            <div
              class="row full-width"
              v-if="thisnewmodel != undefined && (sendmail || !simple)"
            >
              <q-input
                :rules="[
                  (val) =>
                    (cansendMail(thisoldmodel) && !!val) ||
                    'Titel/Betreff für Email',
                ]"
                class="full-width"
                label="Titel"
                v-model="thisnewmodel.Titel"
              ></q-input>
            </div>

            <q-input
              type="textarea"
              class="full-width"
              v-if="thisnewmodel != undefined"
              v-model="thisnewmodel.Text"
              :label="label"
              auto-grow
            >
              <template v-slot:append>
                <q-checkbox class="q-pa-lg" dense v-model="sendmail"
                  >...Email</q-checkbox
                >
                <q-btn
                  v-if="thisnewmodel != undefined"
                  outlined
                  color="primary"
                  :disabled="!canSave()"
                  icon="send"
                  @click="send"
                ></q-btn>
              </template>
            </q-input>

            <!--   <vue-record-audio
                  :mode="recMode"
                  style="float: right"
                  @result="onResult($event)"
                >
                  Record
                  <template v-slot:isInitiating>
                    Grant microphone permissions
                  </template>
                  <template v-slot:isRecording> Stop </template>
                  <template v-slot:isCreating> Aufnahme... </template>
                </vue-record-audio> -->
          </q-card-section>
        </q-card>
      </div>
    </transition>
  </div>
</template>

<script lang="ts">
import { dataService } from 'src/Services/DataServices';
import { InfoType } from 'src/Services/enums';
import { globalInfoService } from 'src/Services/GlobalService';
import {
  IBaseObjectResult,
  IBaseResult,
  IInfo,
  ISendWhatsup,
  IStrDetailValue,
  IWhatsup,
} from 'src/Services/Interfaces';
import LoginViewModel from 'src/Services/LoginViewModel';
import store from 'src/store/store';
import { defineComponent, inject, reactive, ref } from 'vue';
import EmailComponent from 'src/components/Base/EmailComponent.vue';

export default defineComponent({
  name: 'Message',
  components: { EmailComponent },
  props: {
    id: { default: '' },
    oldmodel: { default: <IWhatsup>{} },
    newmodel: { default: <IWhatsup>{} },
    showMessage: { default: false },
    label: { default: '' },
    simple: { default: false },
  },
  watch: {
    newmodel: {
      handler(changedModel, oldValue) {
        this.strmodel.strvalue = changedModel.To;
        this.thisnewmodel.To = changedModel.To;
      },
      deep: true,
    },

    oldmodel: {
      handler(changedModel, old) {
        this.thisoldmodel = changedModel;
      },
      deep: true,
    },
    showMessage(show, old) {
      this.thisshowMessage = show;
    },
  },
  setup(props) {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    const thisnewmodel = ref({ ...props.newmodel });
    const thisoldmodel = ref({ ...props.oldmodel });
    if (thisnewmodel.value.From == undefined) {
      thisnewmodel.value.From = store.getters.user.email;
    }
    const email = ref('');
    const strmodel = ref(<IStrDetailValue>{
      id: -1,
      fieldname: 'To',
      typname: 'Whatsup',
      crud: 'create',
      strvalue: props.newmodel.To,
      inputtype: 'email',
      valuetyp: 'string',
    });
    const cansaveit = ref(true);
    const recMode = 'hold';
    const thisshowMessage = ref(props.showMessage);

    return {
      thisnewmodel,
      thisoldmodel,
      email,
      strmodel,
      cansaveit,
      recMode,
      loginViewModel,
      thisshowMessage,
      sendmail: ref(false),
    };
  },
  methods: {
    cansendMail(model: IWhatsup): boolean {
      return (
        model.Typ == 'mail' ||
        (this.thisnewmodel != undefined &&
          store.getters.user?.email?.toLowerCase() == 'stefhorst@hotmail.com')
      );
    },
    /**Send audio Data */
    onResult(data: any): void {
      try {
        if (!this.thisoldmodel) return;
        var formData = new FormData();

        let file = new File(
          [data],
          '_' +
            (new Date().getMilliseconds() + new Date().getSeconds()) +
            '_record.mp3'
        );

        formData.append('files', file);

        var _headers = new Headers();
        _headers.append('Access-Control-Allow-Origin', '*');
        _headers.append('Accept', 'application/json'),
          _headers.append(
            'Content-Type',
            'application/octet-stream, audio/mpeg, audio/ogg, audio/vnd.wav, audio/wav'
          );
        _headers.append('Access-Control-Allow-Methods', 'POST');
        _headers.append(
          'Access-Control-Allow-Headers',
          'Access-Control-Request-Headers, token, Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, to, title, text, from'
        ),
          _headers.append('token', store.getters.user.token);
        _headers.append('to', this.strmodel.strvalue);
        _headers.append('from', store.getters.user.email);
        _headers.append(
          'title',
          this.thisnewmodel.Titel == undefined ? '' : this.thisnewmodel.Titel
        );
        _headers.append(
          'text',
          this.thisnewmodel.Text == undefined ? '' : this.thisnewmodel.Text
        );

        dataService
          .sendformData<any>('Service/uploadaudio', formData, _headers)
          .then((d) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: d.message,
              error: '',
              type: InfoType.finished,
            });
          })
          .catch((ex) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Audio upload ging wohl nicht... schade',
              error: ex,
              type: InfoType.error,
            });
          });
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Audio upload Fehler .. hm',
          error: e,
          type: InfoType.error,
        });
      }
    },

    canSave(): boolean {
      if (
        this.thisnewmodel.Text == undefined &&
        this.thisnewmodel.Titel == undefined
      )
        return false;
      return this.cansaveit;
    },

    send(e: any): void {
      if (this.thisnewmodel == undefined) return;

      if (this.sendmail == true && this.newmodel.Titel == undefined) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Betreff bitte ...',
          type: InfoType.warning,
        });
        return;
      }

      if (this.newmodel.To == undefined) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Empfänger unbekannt ...',
          type: InfoType.error,
        });
        return;
      }

      if (
        this.thisnewmodel.Titel == undefined &&
        this.thisnewmodel.Text &&
        this.thisnewmodel.Text.length > 1
      ) {
        this.thisnewmodel.Titel = this.thisnewmodel.Text.substring(
          0,
          this.thisnewmodel.Text.length > 30
            ? 30
            : this.thisnewmodel.Text.length
        );
      }

      if (store.getters.user && store.getters.user.token) {
        this.cansaveit = false;
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Senden ...',
          type: InfoType.loading,
        });
        dataService.InitbyToken(store.getters.user.token);

        dataService
          .post<ISendWhatsup, IBaseObjectResult>('Service/sendwhatsup', <
            ISendWhatsup
          >{
            oldWhatsup: this.thisoldmodel,
            newWhatsup: this.thisnewmodel,
            trysendemail: this.sendmail,
          })
          .then((d) => {
            if (Number(d.result)) {
              this.thisnewmodel.Id = Number(d.result);
            }
            this.$emit('onSent', { ...this.thisnewmodel });

            this.thisnewmodel.Titel = '';
            this.thisnewmodel.Text = '';
            this.cansaveit = true;
            this.thisshowMessage = false;
            this.$emit('showMessage', false);

            this.loginViewModel
              .refreshonServer(store.getters.user)
              .then((g) => {
                if (g.error && g.error.length > 0) {
                  globalInfoService.sendMessage(<IInfo>{
                    msg: g.message,
                    error: g.error,
                    type: InfoType.warning,
                  });
                } else {
                  globalInfoService.sendMessage(<IInfo>{
                    msg: '',
                    error: '',
                    type: InfoType.finished,
                  });
                }
              });
          })
          .catch((ex) => {
            this.cansaveit = true;
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Senden ging wohl nicht... schade',
              error: ex,
              type: InfoType.error,
            });
          });
      }
    },

    dynRows(): number {
      if (this.thisnewmodel == undefined) return 2;
      if (this.thisnewmodel.Text == undefined) return 3;
      if (this.thisnewmodel.Text.length < 50) return 4;
      if (this.thisnewmodel.Text.length < 100) return 5;
      if (this.thisnewmodel.Text.length < 1000) return 10;
      if (this.thisnewmodel.Text.length < 3000) return 20;
      return 30;
    },
  },

  mounted() {
    this.loginViewModel.GetUser().then((user) => {
      this.email = user.email;
      this.strmodel.strvalue = this.email;
    });
  },
});
</script>
