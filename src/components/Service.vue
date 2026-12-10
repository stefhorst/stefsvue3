<template>
  <Intro v-if="canIntro()"></Intro>
  <q-card class="bg-green-1 text-dark q-pa-md q-gutter-md" transition-show="fade" transition-hide="jump-up">
    <Titel title="Service"></Titel>
    <q-card-section>
      <div class="row">
        <div class="col-2 q-mt-xs">Einstellungen</div>
        <div class="col-md-3 col-xs-6">
          <q-btn rounded :disabled="!viewmodel.canEinstellungen()" class="bg-blue-2"
            v-on:click="viewmodel.onEinstellungen()">Bearbeiten</q-btn>
        </div>
        <div v-if="validToken" class="col-md-3 col-xs-6">
          <q-btn rounded class="bg-blue-2 "
            :to="{ path: '/changepassword', query: currentEmail ? { email: currentEmail } : {} }">
            Passwort ändern
          </q-btn>
        </div>
      </div>

      <div v-if="validToken" class="row q-mt-md">
        <div class="col-md-2 col-xs-12 q-mt-xs">Outlook</div>
        <div class="col-10">
          <q-btn rounded class="bg-blue-2" :loading="graphStarting" :disable="graphPending"
            @click="startGraphSignIn">Outlook verbinden</q-btn>
            <div v-if="graphCode" class="q-mt-sm">
            Öffnen Sie
            <a :href="graphVerificationUrl" target="_blank" rel="noopener noreferrer">Microsoft-Anmeldung</a>
            und geben Sie diesen Code ein: <strong>{{ graphCode }}</strong>
          </div>
          <div v-if="graphMessage" class="q-mt-sm" role="status">{{ graphMessage }}</div>
        </div>
      </div>

      <div class="row  q-mt-md gutter ">
        <div class="col-md-2 col-xs-6   q-mt-xs">Daten</div>
        <div class="col-md-3 col-xs-6">
          <q-btn title="alte Whatsups auf gelesen setzen" rounded class="bg-blue-2"
            v-on:click="viewmodel.onWhatsupClean()">Whatsups bereinigen</q-btn>
        </div>
        <div class="col-md-3 col-xs-6" v-if="viewmodel.canDataSave()">
          <q-btn title="alte Whatsups auf gelesen setzen" rounded class="bg-blue-2"
            v-on:click="viewmodel.onDataClean()">Daten bereinigen</q-btn>
        </div>
        <div v-if="viewmodel.canDataSave()" class="col-md-3 col-xs-6">
          <q-btn rounded class="bg-amber-3" v-on:click="viewmodel.onDataSave()">Sichern</q-btn>
        </div>
      </div>

      <div class="row q-mt-md" v-if="viewmodel.canNeuStart()">
        <div class="col-2 q-mt-xs ">Neustart</div>
        <div class="col">
          <ConfirmActionButton @doAction="viewmodel.onNeuStart" :actionLabel="'Serverneustart'" :model="undefined">
          </ConfirmActionButton>
        </div>
      </div>


      <div class="row wrap q-mt-md" v-if="viewmodel.CanShowLog()">
        <div class="col-2  q-mt-xs">Log</div>
        <div class="col-3">
          <q-btn rounded class="bg-amber-3" v-on:click="viewmodel.ongetLog()">Log</q-btn>
        </div>
        <div class="col-3">
          <q-btn rounded class="bg-amber-3" v-on:click="viewmodel.ongetServerinfos()">Serverinfos</q-btn>
        </div>
      </div>
      <div class="row q-mt-md" v-if="viewmodel.CanShowLog()">
        <div class="col-2  q-mt-xs">Debug</div>
        <div class="col">
          <q-btn rounded class="bg-amber-3" v-on:click="viewmodel.ongetConsole()">Console</q-btn>
        </div>
      </div>
    </q-card-section>
    <hr>
    <q-expansion-item append label="Felder, Rechte" v-model="expanded">
      <q-card-section>

        <div class="row wrap">

          <div class="col-4   col-md-3 q-mt-xs">
            <q-btn rounded
              :disabled="!viewmodel.hasPermission('Webserver-Admin', 'Service', 'CanShowTypen', 'Typen bearbeiten')"
              class="bg-blue-2" v-on:click="viewmodel.onTypen()">Typen</q-btn>
          </div>
          <div class="col-4   col-md-3 q-mt-xs">
            <q-btn rounded
              :disabled="!viewmodel.hasPermission('Webserver-Admin', 'Service', 'CanShowFelder', 'Felder bearbeiten')"
              class="bg-blue-2" v-on:click="viewmodel.onFelder()">Felder</q-btn>
          </div>
          <div class="col-4 col-md-3 q-mt-xs">
            <q-btn rounded
              v-if="viewmodel.hasPermission('Webserver-Admin', 'Service', 'CanEditRechte', 'Rechte bearbeiten')"
              class="bg-blue-2" v-on:click="viewmodel.onRechte()">Rechte</q-btn>
          </div>
        </div>

      </q-card-section>
    </q-expansion-item>
  </q-card>
</template>

<script lang="ts">
import LoginViewModel from 'src/Services/LoginViewModel';
import DataServices from 'src/Services/DataServices';
import { InfoType } from 'src/Services/enums';
import { globalInfoService } from 'src/Services/GlobalService';
import { IInfo, IUser } from 'src/Services/Interfaces';
import store from 'src/store/store';
import { computed, defineComponent, inject, onUnmounted, ref, watch } from 'vue';
import Intro from 'src/components/Intro.vue';
import Titel from 'src/components/Titel.vue';
import ConfirmActionButton from 'src/components/Controls/ConfirmActionButton.vue';

export default defineComponent({
  components: { Intro, Titel, ConfirmActionButton },
  name: 'Service',
  unmounted() {

  },
  setup() {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    const validToken = ref(false);
    const tokenService = new DataServices();
    const graphStarting = ref(false);
    const graphPending = ref(false);
    const graphCode = ref('');
    const graphVerificationUrl = ref('');
    const graphMessage = ref('');
    let graphRequest: AbortController | undefined;
    let graphTimer: ReturnType<typeof setTimeout> | undefined;

    function stopGraphSignIn() {
      graphRequest?.abort();
      graphRequest = undefined;
      if (graphTimer) clearTimeout(graphTimer);
      graphTimer = undefined;
      graphStarting.value = false;
      graphPending.value = false;
      graphCode.value = '';
      graphVerificationUrl.value = '';
    }

    function graphError(status: number): string {
      if (status === 401) return 'Bitte erneut auf der Website anmelden.';
      if (status === 403) return 'Nur der konfigurierte Besitzer kann Outlook verbinden.';
      if (status === 404) return 'Outlook Graph ist auf dem Server nicht aktiviert.';
      if (status === 409) return 'Eine Outlook-Anmeldung läuft bereits.';
      if (status === 503) return 'Outlook Graph ist auf dem Server nicht richtig konfiguriert.';
      return `Outlook-Anmeldung fehlgeschlagen (HTTP ${status}).`;
    }

    async function graphFetch(path: string, method: 'GET' | 'POST', token: string, signal: AbortSignal) {
      const base = new URL(tokenService.baseurl || '', window.location.href);
      if (base.protocol !== 'https:') throw new Error('Die Outlook-Anmeldung erfordert eine HTTPS-Verbindung.');
      const response = await fetch(new URL(`api/graph-mail/authorization/${path}`, base), {
        method,
        headers: { token },
        signal,
        cache: 'no-store',
        redirect: 'error',
      });
      if (!response.ok) throw new Error(graphError(response.status));
      return response.json();
    }

    async function pollGraphStatus(token: string, expiresAt: number, controller: AbortController) {
      if (Date.now() >= expiresAt) {
        stopGraphSignIn();
        graphMessage.value = 'Der Code ist abgelaufen. Bitte erneut versuchen.';
        return;
      }
      try {
        const status = await graphFetch('status', 'GET', token, controller.signal);
        if (controller.signal.aborted) return;
        if (status.State === 'authorized') {
          stopGraphSignIn();
          graphMessage.value = 'Outlook wurde erfolgreich verbunden.';
        } else if (status.State === 'failed') {
          stopGraphSignIn();
          graphMessage.value = `Outlook konnte nicht verbunden werden (${status.Error || 'authorization_failed'}).`;
        } else if (status.State === 'pending' || status.State === 'starting') {
          graphTimer = setTimeout(() => { void pollGraphStatus(token, expiresAt, controller); }, 3000);
        } else {
          throw new Error('Der Server hat einen unbekannten Anmeldestatus zurückgegeben.');
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        stopGraphSignIn();
        graphMessage.value = error instanceof Error ? error.message : 'Outlook-Anmeldung fehlgeschlagen.';
      }
    }

    async function startGraphSignIn() {
      const token = store.state.user.token;
      if (!token) {
        graphMessage.value = 'Bitte zuerst auf der Website anmelden.';
        return;
      }
      stopGraphSignIn();
      graphMessage.value = '';
      graphStarting.value = true;
      const controller = new AbortController();
      graphRequest = controller;
      try {
        const result = await graphFetch('device-code', 'POST', token, controller.signal);
        if (controller.signal.aborted) return;
        const uri = new URL(result.VerificationUri);
        const expiresAt = Date.parse(result.ExpiresOn);
        if (uri.protocol !== 'https:' ||
            (uri.hostname !== 'microsoft.com' && !uri.hostname.endsWith('.microsoft.com')) ||
            uri.username || uri.password || !result.UserCode || !Number.isFinite(expiresAt)) {
          throw new Error('Der Server hat ungültige Anmeldedaten zurückgegeben.');
        }
        graphVerificationUrl.value = uri.href;
        graphCode.value = result.UserCode;
        graphStarting.value = false;
        graphPending.value = true;
        graphMessage.value = 'Warten auf die Microsoft-Anmeldung …';
        void pollGraphStatus(token, expiresAt, controller);
      } catch (error) {
        if (controller.signal.aborted) return;
        stopGraphSignIn();
        graphMessage.value = error instanceof Error ? error.message : 'Outlook-Anmeldung fehlgeschlagen.';
      }
    }

    onUnmounted(stopGraphSignIn);

    watch(
      () => store.state.user.token,
      (token, _previousToken, onCleanup) => {
        let current = true;
        onCleanup(() => { current = false; });
        stopGraphSignIn();
        graphMessage.value = '';
        validToken.value = false;
        if (!token) return;

        tokenService.InitbyToken(token);
        tokenService.get<IUser>('Service/GetUserInfos')
          .then(() => {
            if (current) validToken.value = true;
          })
          .catch((error) => {
            if (current) {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Tokenprüfung fehlgeschlagen',
                type: InfoType.error,
                error,
              });
            }
          });
      },
      { immediate: true },
    );

    return {
      viewmodel: loginViewModel,
      validToken,
      graphStarting,
      graphPending,
      graphCode,
      graphVerificationUrl,
      graphMessage,
      startGraphSignIn,
      currentEmail: computed(() => store.state.user.email),
      tab: ref('user'),
      expanded: ref(true)
    };
  },
  methods: {
    canIntro(): boolean {
      return this.$router.currentRoute.value.fullPath.indexOf("login") > -1;
    }
  }
});
</script>
