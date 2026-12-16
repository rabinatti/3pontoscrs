import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HeaderApp from '../../components/headerApp/HeaderApp';
import AppInput from '../../components/appInput/AppInput';
import AppButton from '../../components/appButton/AppButton';
import { API_BASE_URL } from '../../integrations/api';
import styles from './Style';

export default function ConfiguracaoPrestadorScreen({ route, navigation }) {
  const prestadorInicial = route?.params?.prestador || {};
  const idUsuario = prestadorInicial.idUsuario ?? prestadorInicial.id;

  const [nomeFantasia, setNomeFantasia] = useState(
    prestadorInicial.nomeFantasiaPrestador || ''
  );
  const [descricao, setDescricao] = useState(
    prestadorInicial.descricaoPrestador || ''
  );
  const [logotipoUrl, setLogotipoUrl] = useState(
    prestadorInicial.logotipoUrlPrestador || ''
  );
  const [novaFotoUrl, setNovaFotoUrl] = useState('');
  const [fotos, setFotos] = useState(
    prestadorInicial.fotos
      ? String(prestadorInicial.fotos)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : []
  );

  const [servicosDisponiveis, setServicosDisponiveis] = useState([]);
  const [selecionados, setSelecionados] = useState(
    prestadorInicial.idsServico
      ? String(prestadorInicial.idsServico)
          .split(',')
          .map((id) => Number(id.trim()))
          .filter(Boolean)
      : []
  );
  const [limiteServicos] = useState(3);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    async function carregarServicos() {
      try {
        const resp = await fetch(`${API_BASE_URL}/servicos`);
        if (resp.ok) {
          const data = await resp.json();
          setServicosDisponiveis(Array.isArray(data) ? data : []);
        }
      } catch {
        // Ignora falha de rede inicial
      }
    }
    carregarServicos();
  }, []);

  function toggleServico(idServico) {
    const idNum = Number(idServico);
    setSelecionados((atual) => {
      if (atual.includes(idNum)) {
        return atual.filter((item) => item !== idNum);
      }
      if (atual.length >= limiteServicos) {
        Alert.alert(
          'Limite do pacote',
          `Você pode selecionar até ${limiteServicos} serviço(s) no seu pacote atual.`
        );
        return atual;
      }
      return [...atual, idNum];
    });
  }

  function adicionarFoto() {
    const url = novaFotoUrl.trim();
    if (!url) return;
    setFotos((atual) => [...atual, url]);
    setNovaFotoUrl('');
  }

  function removerFoto(index) {
    setFotos((atual) => atual.filter((_, i) => i !== index));
  }

  async function handleSalvar() {
    if (!idUsuario) {
      Alert.alert('Erro', 'Prestador não identificado.');
      return;
    }
    if (!nomeFantasia.trim()) {
      Alert.alert('Atenção', 'Informe o nome fantasia.');
      return;
    }

    setSalvando(true);
    try {
      const resp = await fetch(`${API_BASE_URL}/prestadores/${idUsuario}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nomeFantasiaPrestador: nomeFantasia.trim(),
          descricaoPrestador: descricao.trim(),
          logotipoUrlPrestador: logotipoUrl.trim(),
          contatoPrestador: prestadorInicial.contatoPrestador || '',
          disponivelPrestador: prestadorInicial.disponivelPrestador ?? 1,
          idsServico: selecionados,
          fotos,
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        Alert.alert('Erro', data.message || 'Não foi possível salvar.');
        return;
      }

      Alert.alert('Sucesso', 'Página do prestador atualizada!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('Erro', 'Falha de conexão com o servidor.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <HeaderApp
        nomeUsuario={nomeFantasia || 'Configurar Prestador'}
        onSair={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.titulo}>Configurar minha página</Text>

        <AppInput
          label="Nome fantasia"
          value={nomeFantasia}
          onChangeText={setNomeFantasia}
          placeholder="Ex.: Elétrica Prime Predial"
        />

        <AppInput
          label="Descrição dos serviços"
          value={descricao}
          onChangeText={setDescricao}
          placeholder="Descreva sua experiência e serviços"
        />

        <AppInput
          label="URL do logotipo"
          value={logotipoUrl}
          onChangeText={setLogotipoUrl}
          placeholder="https://..."
          autoCapitalize="none"
        />

        <Text style={styles.secaoTitulo}>Fotos do trabalho ({fotos.length})</Text>
        <View style={styles.linhaFoto}>
          <View style={styles.flex1}>
            <AppInput
              value={novaFotoUrl}
              onChangeText={setNovaFotoUrl}
              placeholder="URL da foto"
              autoCapitalize="none"
            />
          </View>
          <TouchableOpacity style={styles.btnAdd} onPress={adicionarFoto}>
            <Ionicons name="add" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {fotos.map((url, idx) => (
          <View key={`${url}-${idx}`} style={styles.itemLista}>
            <Text style={styles.textoLista} numberOfLines={1}>
              {url}
            </Text>
            <TouchableOpacity onPress={() => removerFoto(idx)}>
              <Ionicons name="trash-outline" size={20} color="#DC2626" />
            </TouchableOpacity>
          </View>
        ))}

        <Text style={styles.secaoTitulo}>
          Serviços ({selecionados.length}/{limiteServicos} no pacote)
        </Text>
        <View style={styles.chipsBox}>
          {servicosDisponiveis.map((srv) => {
            const id = Number(srv.idServico);
            const ativo = selecionados.includes(id);
            return (
              <TouchableOpacity
                key={id}
                style={[styles.chip, ativo && styles.chipAtivo]}
                onPress={() => toggleServico(id)}
              >
                <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                  {srv.nomeServico}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.acoes}>
          <AppButton
            title="Voltar"
            variant="outline"
            onPress={() => navigation.goBack()}
          />
          <AppButton
            title={salvando ? 'Salvando...' : 'Salvar configuração'}
            onPress={handleSalvar}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
