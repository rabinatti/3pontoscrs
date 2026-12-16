import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import HeaderApp from '../../components/headerApp/HeaderApp';
import AppButton from '../../components/appButton/AppButton';
import AppInput from '../../components/appInput/AppInput';
import PoliticasModal from '../../components/politicasModal/PoliticasModal';
import styles from './Style';

import { obterUsuarioLogado, logoutUsuario } from '../../services/authService';
import { API_BASE_URL } from '../../integrations/api';

function verificarSeEhPrestador(u) {
  if (!u) return false;
  if (u.ehPrestador === true || u.isPrestador === true || Boolean(u.idPrestador)) return true;
  const tipo = String(u.tipoUsuario || u.tipo || u.perfil || '').toUpperCase();
  return tipo === 'PRESTADOR';
}

export default function PerfilScreen({ navigation }) {
  const [usuario, setUsuario] = useState({ nomeUsuario: 'Usuário', emailUsuario: '' });
  const [ehPrestador, setEhPrestador] = useState(false);
  const [dadosPrestador, setDadosPrestador] = useState(null);
  const [modalPoliticas, setModalPoliticas] = useState(false);

  const [modalEditar, setModalEditar] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [form, setForm] = useState({
    emailUsuario: '',
    celularUsuario: '',
    cepUsuario: '',
    logradouroUsuario: '',
    numeroCasaUsuario: '',
    bairroUsuario: '',
    cidadeUsuario: '',
  });

  useFocusEffect(
    React.useCallback(() => {
      let ativo = true;

      async function carregarUsuario() {
        const u = await obterUsuarioLogado();
        if (!u || !ativo) return;

        setUsuario(u);
        const userId = u.idUsuario ?? u.id;
        let isPrest = verificarSeEhPrestador(u);

        if (userId) {
          try {
            const resp = await fetch(`${API_BASE_URL}/prestadores`);
            if (resp.ok) {
              const lista = await resp.json();
              const encontrado = Array.isArray(lista)
                ? lista.find((p) => Number(p.idUsuario) === Number(userId))
                : null;
              if (encontrado) {
                isPrest = true;
                if (ativo) setDadosPrestador(encontrado);
              }
            }
          } catch (e) {
            console.log('Erro ao verificar prestador:', e);
          }
        }

        if (ativo) setEhPrestador(isPrest);
      }

      carregarUsuario();
      return () => {
        ativo = false;
      };
    }, [])
  );

  function abrirModalEdicao() {
    setForm({
      emailUsuario: usuario.emailUsuario || '',
      celularUsuario: usuario.celularUsuario || '',
      cepUsuario: usuario.cepUsuario || '',
      logradouroUsuario: usuario.logradouroUsuario || '',
      numeroCasaUsuario: usuario.numeroCasaUsuario || '',
      bairroUsuario: usuario.bairroUsuario || '',
      cidadeUsuario: usuario.cidadeUsuario || '',
    });
    setModalEditar(true);
  }

  async function handleSalvarPerfil() {
    const userId = usuario.idUsuario ?? usuario.id;
    if (!userId) {
      Alert.alert('Erro', 'Não foi possível identificar o usuário logado.');
      return;
    }

    if (!form.emailUsuario.trim() || !form.celularUsuario.trim()) {
      Alert.alert('Atenção', 'Preencha e-mail e celular.');
      return;
    }

    setSalvando(true);
    try {
      const resp = await fetch(`${API_BASE_URL}/usuarios/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await resp.json();
      if (!resp.ok) {
        Alert.alert('Erro', data.message || 'Não foi possível salvar as alterações.');
        return;
      }

      const atualizado = { ...usuario, ...data };
      setUsuario(atualizado);
      setModalEditar(false);
      Alert.alert('Sucesso', 'Dados atualizados com sucesso.');
    } catch {
      Alert.alert('Erro', 'Falha de conexão ao salvar os dados.');
    } finally {
      setSalvando(false);
    }
  }

  async function handleSair() {
    await logoutUsuario();
    navigation.replace('Inicial');
  }

  function abrirConfiguracaoPrestador() {
    navigation.navigate('ConfiguracaoPrestador', {
      prestador: dadosPrestador || {
        idUsuario: usuario.idUsuario ?? usuario.id,
        nomeFantasiaPrestador: usuario.nomeUsuario,
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <HeaderApp
        nomeUsuario={usuario.nomeUsuario}
        onSair={handleSair}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.cartaoUsuario}>
          <View style={styles.avatarGrande}>
            <Text style={styles.avatarTexto}>
              {(usuario.nomeUsuario || 'U').charAt(0).toUpperCase()}
            </Text>
          </View>

          <View style={styles.infoUsuario}>
            <Text style={styles.nome}>{usuario.nomeUsuario}</Text>
            <Text style={styles.email}>{usuario.emailUsuario}</Text>

            <View style={styles.seloVerificado}>
              <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
              <Text style={styles.textoSelo}>
                {ehPrestador ? 'Prestador verificado' : 'Conta verificada'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.listaMenu}>
          <TouchableOpacity
            style={styles.itemMenu}
            onPress={abrirModalEdicao}
          >
            <View style={styles.textoMenuBox}>
              <Text style={styles.tituloItem}>Editar dados e endereço</Text>
              <Text style={styles.subItem}>Alterar e-mail, celular e endereço</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.itemMenu}
            onPress={() => navigation.navigate('Meus Pedidos')}
          >
            <View style={styles.textoMenuBox}>
              <Text style={styles.tituloItem}>Meus pedidos</Text>
              <Text style={styles.subItem}>Acompanhar solicitações</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </TouchableOpacity>

          {ehPrestador ? (
            <TouchableOpacity
              style={styles.itemMenu}
              onPress={abrirConfiguracaoPrestador}
            >
              <View style={styles.textoMenuBox}>
                <Text style={styles.tituloItem}>Configurar minha página</Text>
                <Text style={styles.subItem}>Editar nome fantasia, descrição, logo, fotos e serviços</Text>
              </View>
              <Ionicons name="construct-outline" size={20} color="#F37021" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.itemMenu}
              onPress={() => navigation.navigate('Ser Prestador')}
            >
              <View style={styles.textoMenuBox}>
                <Text style={styles.tituloItem}>Quero ser prestador</Text>
                <Text style={styles.subItem}>Ver pacotes Básico, Plus e Premium</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.itemMenu, styles.semBorda]}
            onPress={() => setModalPoliticas(true)}
          >
            <View style={styles.textoMenuBox}>
              <Text style={styles.tituloItem}>Políticas de Utilização</Text>
              <Text style={styles.subItem}>Regras e avaliação obrigatória</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        <View style={styles.boxAviso}>
          <Text style={styles.tituloAviso}>Avaliação obrigatória</Text>
          <Text style={styles.textoAviso}>
            Ao final de cada solicitação, avalie o prestador. A falta de avaliação pode levar ao bloqueio da conta.
          </Text>
        </View>

        <AppButton
          title="Sair da conta"
          variant="outline"
          icon="log-out-outline"
          onPress={handleSair}
        />
      </ScrollView>

      <Modal
        visible={modalEditar}
        animationType="slide"
        transparent
        onRequestClose={() => setModalEditar(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>Editar dados do perfil</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <AppInput
                label="E-mail"
                value={form.emailUsuario}
                onChangeText={(v) => setForm((prev) => ({ ...prev, emailUsuario: v }))}
                placeholder="seu@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <AppInput
                label="Celular"
                value={form.celularUsuario}
                onChangeText={(v) => setForm((prev) => ({ ...prev, celularUsuario: v }))}
                placeholder="(13) 99999-9999"
                mask="celular"
                keyboardType="phone-pad"
              />
              <AppInput
                label="CEP"
                value={form.cepUsuario}
                onChangeText={(v) => setForm((prev) => ({ ...prev, cepUsuario: v }))}
                placeholder="00000-000"
                mask="cep"
                keyboardType="numeric"
              />
              <AppInput
                label="Logradouro"
                value={form.logradouroUsuario}
                onChangeText={(v) => setForm((prev) => ({ ...prev, logradouroUsuario: v }))}
                placeholder="Rua / Avenida"
              />
              <AppInput
                label="Número"
                value={form.numeroCasaUsuario}
                onChangeText={(v) => setForm((prev) => ({ ...prev, numeroCasaUsuario: v }))}
                placeholder="Número"
                keyboardType="numeric"
              />
              <AppInput
                label="Bairro"
                value={form.bairroUsuario}
                onChangeText={(v) => setForm((prev) => ({ ...prev, bairroUsuario: v }))}
                placeholder="Bairro"
              />
              <AppInput
                label="Cidade"
                value={form.cidadeUsuario}
                onChangeText={(v) => setForm((prev) => ({ ...prev, cidadeUsuario: v }))}
                placeholder="Cidade"
              />
            </ScrollView>

            <View style={styles.modalAcoes}>
              <AppButton
                title="Cancelar"
                variant="outline"
                onPress={() => setModalEditar(false)}
              />
              <AppButton
                title={salvando ? 'Salvando...' : 'Salvar alterações'}
                onPress={handleSalvarPerfil}
              />
            </View>
          </View>
        </View>
      </Modal>

      <PoliticasModal
        visible={modalPoliticas}
        onClose={() => setModalPoliticas(false)}
      />
    </SafeAreaView>
  );
}
