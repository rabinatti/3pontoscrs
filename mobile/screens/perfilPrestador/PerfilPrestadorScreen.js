import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import styles from './Style';
import { obterUsuarioLogado } from '../../services/authService';
import { realizarPedido } from '../../services/pedidoService';
import { API_BASE_URL } from '../../integrations/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PerfilPrestadorScreen({ route, navigation }) {
  const prestador = route?.params?.prestador || {};

  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [ehDono, setEhDono] = useState(false);
  const [editando, setEditando] = useState(false);
  const [nomeFantasia, setNomeFantasia] = useState(prestador.nomeFantasiaPrestador || '');
  const [descricao, setDescricao] = useState(prestador.descricaoPrestador || '');
  const [logoUrl, setLogoUrl] = useState(prestador.logotipoUrlPrestador || null);
  const [salvando, setSalvando] = useState(false);
  const [enviandoContato, setEnviandoContato] = useState(false);

  const baseHost = API_BASE_URL.replace('/api', '');

  const fotosCarrossel = Array.isArray(prestador.fotos)
    ? prestador.fotos.map((f) => (typeof f === 'string' ? f : f.urlFoto)).filter(Boolean)
    : typeof prestador.fotos === 'string' && prestador.fotos.trim()
      ? prestador.fotos.split(',').map((u) => u.trim()).filter(Boolean)
      : [];

  useEffect(() => {
    obterUsuarioLogado().then((u) => {
      setUsuarioLogado(u || null);
      if (u && Number(u.idUsuario) === Number(prestador.idUsuario)) {
        setEhDono(true);
      }
    });
  }, [prestador.idUsuario]);

  const nomeExibido = nomeFantasia || prestador.nomeFantasiaPrestador || 'Prestador';

  const iniciais = nomeExibido
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const telefoneBruto =
    prestador.celularUsuario || prestador.contatoPrestador || prestador.whatsappPrestador || '';
  const emailContato = prestador.emailUsuario || prestador.emailPrestador || '';

  async function salvarPerfil() {
    if (!nomeFantasia.trim()) {
      Alert.alert('Atenção', 'Informe o nome fantasia.');
      return;
    }

    setSalvando(true);
    try {
      const resp = await fetch(`${API_BASE_URL}/prestadores/${prestador.idUsuario}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nomeFantasiaPrestador: nomeFantasia.trim(),
          descricaoPrestador: descricao,
        }),
      });

      const dados = await resp.json();
      if (!resp.ok) {
        throw new Error(dados.message || dados.erro || 'Erro ao atualizar perfil.');
      }

      setNomeFantasia(dados.nomeFantasiaPrestador ?? nomeFantasia.trim());
      setDescricao(dados.descricaoPrestador ?? descricao);
      setEditando(false);
      Alert.alert('Sucesso', 'Perfil atualizado!');
    } catch (erro) {
      Alert.alert('Erro', erro.message);
    } finally {
      setSalvando(false);
    }
  }

  async function alterarLogo() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Libere o acesso à galeria para trocar o logotipo.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (resultado.canceled) return;

    const foto = resultado.assets[0];
    const extensao = (foto.uri.split('.').pop() || 'jpg').toLowerCase();
    const mimeType = foto.mimeType || (extensao === 'png' ? 'image/png' : 'image/jpeg');

    const formData = new FormData();
    formData.append('logotipo', {
      uri: foto.uri,
      name: `logo_${prestador.idUsuario}.${extensao}`,
      type: mimeType,
    });

    try {
      const resp = await fetch(`${API_BASE_URL}/prestadores/${prestador.idUsuario}/logo`, {
        method: 'POST',
        body: formData,
      });

      const texto = await resp.text();
      let dados;
      try {
        dados = JSON.parse(texto);
      } catch {
        throw new Error('Resposta inválida do servidor ao enviar imagem.');
      }

      if (!resp.ok) {
        throw new Error(dados.message || dados.erro || 'Erro ao enviar logotipo.');
      }

      setLogoUrl(dados.logotipoUrlPrestador);
      Alert.alert('Sucesso', 'Logotipo atualizado!');
    } catch (erro) {
      Alert.alert('Erro', erro.message);
    }
  }

  function resolverIdServicoParaPedido() {
    if (prestador.idServico) return Number(prestador.idServico);
    if (typeof prestador.idsServico === 'string' && prestador.idsServico.trim()) {
      const primeiroId = Number(prestador.idsServico.split(',')[0].trim());
      if (!Number.isNaN(primeiroId)) return primeiroId;
    }
    return null;
  }

  async function contatarERegistrarPedido() {
    const numeroLimpo = String(telefoneBruto).replace(/\D/g, '');
    if (!numeroLimpo) {
      Alert.alert('Indisponível', 'Este prestador não possui número de WhatsApp cadastrado.');
      return;
    }

    if (!usuarioLogado?.idUsuario) {
      Alert.alert('Login necessário', 'Faça login para registrar o pedido e contatar o prestador.');
      return;
    }

    if (Number(usuarioLogado.idUsuario) === Number(prestador.idUsuario)) {
      Alert.alert('Ação não permitida', 'Você não pode contratar o seu próprio perfil.');
      return;
    }

    const idServico = resolverIdServicoParaPedido();
    if (!idServico) {
      Alert.alert('Serviço indisponível', 'Não foi possível identificar um serviço vinculado a este prestador.');
      return;
    }

    setEnviandoContato(true);
    try {
      await realizarPedido(usuarioLogado.idUsuario, prestador.idUsuario, idServico);

      const mensagem = encodeURIComponent(
        `Olá ${nomeExibido}, encontrei seu perfil no PredialLink e gostaria de solicitar um orçamento.`
      );
      await Linking.openURL(`https://wa.me/55${numeroLimpo}?text=${mensagem}`);
    } catch (erro) {
      Alert.alert('Erro ao registrar pedido', erro.message || 'Não foi possível criar o pedido em aberto.');
    } finally {
      setEnviandoContato(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}
        >
          <Ionicons name="arrow-back" size={22} color="#0F2537" />
          <Text style={{ marginLeft: 6, color: '#0F2537', fontWeight: '600' }}>Voltar para busca</Text>
        </TouchableOpacity>

        {/* Cabeçalho e logotipo */}
        <View style={{ alignItems: 'center', marginBottom: 20 }}>
          <View style={{ position: 'relative' }}>
            {logoUrl ? (
              <Image
                source={{ uri: logoUrl.startsWith('http') ? logoUrl : `${baseHost}${logoUrl}` }}
                style={{ width: 88, height: 88, borderRadius: 44 }}
              />
            ) : (
              <View
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: 44,
                  backgroundColor: '#0F2537',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 28, fontWeight: 'bold' }}>
                  {iniciais}
                </Text>
              </View>
            )}

            {ehDono && (
              <TouchableOpacity
                onPress={alterarLogo}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  backgroundColor: '#E86C24',
                  padding: 7,
                  borderRadius: 16,
                }}
              >
                <Ionicons name="pencil" size={14} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>

          <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#0F2537', marginTop: 12 }}>
            {nomeExibido}
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: '#E86C24',
              fontWeight: '600',
              marginTop: 4,
              textAlign: 'center',
            }}
          >
            {prestador.servicos || 'Serviços não informados'}
          </Text>
        </View>

        {/* Sobre o profissional */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            padding: 16,
            marginBottom: 16,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#0F2537' }}>
              Sobre o profissional
            </Text>
            {ehDono && (
              <TouchableOpacity onPress={() => setEditando(!editando)}>
                <Ionicons name="pencil" size={18} color="#0F2537" />
              </TouchableOpacity>
            )}
          </View>

          {editando ? (
            <View style={{ gap: 12 }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: '#0F2537' }}>
                Nome fantasia
              </Text>
              <TextInput
                value={nomeFantasia}
                onChangeText={setNomeFantasia}
                placeholder="Nome fantasia do negócio..."
                style={{
                  borderWidth: 1,
                  borderColor: '#CBD5E0',
                  borderRadius: 8,
                  padding: 10,
                  color: '#0F2537',
                }}
              />

              <Text style={{ fontSize: 13, fontWeight: '600', color: '#0F2537' }}>
                Descrição dos serviços
              </Text>
              <TextInput
                value={descricao}
                onChangeText={setDescricao}
                multiline
                placeholder="Descreva sua experiência e serviços..."
                style={{
                  borderWidth: 1,
                  borderColor: '#CBD5E0',
                  borderRadius: 8,
                  padding: 12,
                  minHeight: 80,
                  textAlignVertical: 'top',
                  color: '#0F2537',
                }}
              />

              <TouchableOpacity
                onPress={salvarPerfil}
                disabled={salvando}
                style={{
                  backgroundColor: '#0F2537',
                  paddingVertical: 12,
                  borderRadius: 8,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
                  {salvando ? 'Salvando...' : 'Salvar alterações'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={{ fontSize: 14, color: '#4A5568', lineHeight: 20 }}>
              {descricao || 'Nenhuma descrição informada.'}
            </Text>
          )}
        </View>

        {/* Carrossel de fotos */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            paddingVertical: 14,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: 'bold',
              color: '#0F2537',
              paddingHorizontal: 16,
              marginBottom: 10,
            }}
          >
            Fotos do trabalho
          </Text>

          {fotosCarrossel.length > 0 ? (
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
              {fotosCarrossel.map((url, idx) => (
                <View key={`${url}-${idx}`} style={{ width: SCREEN_WIDTH - 32, paddingHorizontal: 16 }}>
                  <Image
                    source={{ uri: url.startsWith('http') ? url : `${baseHost}${url}` }}
                    style={{
                      width: '100%',
                      height: 190,
                      borderRadius: 10,
                      backgroundColor: '#EDF2F7',
                    }}
                    resizeMode="cover"
                  />
                </View>
              ))}
            </ScrollView>
          ) : (
            <Text style={{ fontSize: 13, color: '#64748B', paddingHorizontal: 16 }}>
              Nenhuma foto cadastrada para este prestador no momento.
            </Text>
          )}
        </View>

        {/* Informações de contato */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            gap: 10,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#0F2537' }}>
            Contato
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="call-outline" size={18} color="#0F2537" />
            <Text style={{ fontSize: 14, color: '#334155' }}>
              {telefoneBruto || 'Telefone não informado'}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="mail-outline" size={18} color="#0F2537" />
            <Text style={{ fontSize: 14, color: '#334155' }}>
              {emailContato || 'E-mail não informado'}
            </Text>
          </View>
        </View>

        {/* Botão WhatsApp */}
        <TouchableOpacity
          onPress={contatarERegistrarPedido}
          disabled={enviandoContato}
          style={{
            backgroundColor: '#25D366',
            paddingVertical: 14,
            borderRadius: 10,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Ionicons name="logo-whatsapp" size={20} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }}>
            {enviandoContato ? 'Registrando pedido...' : 'Chamar no WhatsApp'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
