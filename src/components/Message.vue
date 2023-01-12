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
      <div v-if="showMessage == true">
        <q-card color="#E1F5FE" class="alert-info full-width">
          <q-card-section>
            <div v-if="(!simple && !thismodel.Id) || thismodel.Id < 1">
              <EmailComponent :model="strmodel"></EmailComponent>
            </div>
            <div class="row full-width" v-if="!simple && newmodel != undefined">
              <q-input
                class="full-width"
                label="Titel"
                v-model="newmodel.Titel"
              ></q-input>
            </div>
            <div class="row full-width">
              <q-input
                type="textarea"
                class="full-width"
                v-if="newmodel != undefined"
                v-model="newmodel.Text"
                clearable
                :label="label"
                auto-grow
              >
                <template v-slot:append>
                  <q-btn
                    v-if="newmodel != undefined"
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
            </div>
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
    model: { default: <IWhatsup>{} },
    showMessage: { default: false },
    label: { default: '' },
    simple: { default: false },
    toemail: { default: '' },
  },
  watch: {
    model(changedModel, old) {
      this.strmodel.strvalue = changedModel.To;
    },
  },
  setup(props) {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    const newmodel = ref({ ...props.model });
    const thismodel = ref(<IWhatsup>{});

    const email = ref('');
    const strmodel = ref(<IStrDetailValue>{
      id: -1,
      fieldname: 'To',
      typname: 'Whatsup',
      crud: 'create',
      strvalue: props.model.From,
      inputtype: 'email',
      valuetyp: 'string',
    });
    const cansaveit = ref(true);
    const recMode = 'hold';
    const thisshowMessage = ref(props.showMessage);

    return {
      newmodel,
      thismodel,
      email,
      strmodel,
      cansaveit,
      recMode,
      loginViewModel,
      thisshowMessage,
    };
  },
  methods: {
    /**Send audio Data */
    onResult(data: any): void {
      try {
        if (!this.thismodel) return;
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
          this.newmodel.Titel == undefined ? '' : this.newmodel.Titel
        );
        _headers.append(
          'text',
          this.newmodel.Text == undefined ? '' : this.newmodel.Text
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
      if (!this.newmodel.Text && !this.newmodel.Titel) return false;
      return this.cansaveit;
    },

    send(e: any): void {
      if (this.newmodel == undefined) return;
      if (
        this.newmodel.Titel == undefined &&
        this.newmodel.Text &&
        this.newmodel.Text.length > 1
      ) {
        this.newmodel.Titel = this.newmodel.Text.substring(
          0,
          this.newmodel.Text.length > 30 ? 30 : this.newmodel.Text.length
        );
      }
      if (store.getters.user && store.getters.user.token) {
        this.cansaveit = false;
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Senden ...',
          type: InfoType.loading,
        });
        dataService.InitbyToken(store.getters.user.token);
        if (
          (this.toemail == undefined && !this.thismodel.Id) ||
          (this.thismodel.Id < 1 && this.strmodel.strvalue)
        ) {
          this.newmodel.To = this.strmodel.strvalue;
        } else if (this.toemail) {
          this.newmodel.To = this.toemail;
        }

        dataService
          .post<ISendWhatsup, IBaseResult>('Service/sendwhatsup', <
            ISendWhatsup
          >{
            oldWhatsup: this.thismodel,
            newWhatsup: this.newmodel,
          })
          .then((d) => {
            this.$emit('onSent', { ...this.newmodel });

            this.newmodel.Titel = '';
            this.newmodel.Text = '';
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
      if (this.newmodel == undefined) return 2;
      if (this.newmodel.Text == undefined) return 3;
      if (this.newmodel.Text.length < 50) return 4;
      if (this.newmodel.Text.length < 100) return 5;
      if (this.newmodel.Text.length < 1000) return 10;
      if (this.newmodel.Text.length < 3000) return 20;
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
