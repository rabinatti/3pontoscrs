import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import HeaderApp from '../../components/headerApp/HeaderApp';
import AppButton from '../../components/appButton/AppButton';
import styles from './Style';
import { listarPrestadores } from '../../services/prestadorService';

export default function CatalogoScreen({ navigation }) {
  const [busca, setBusca] = useState('');
  const [servicoAtivo, setServicoAtivo] = useState('Todas');
  const [prestadores, setPrestadores] = useState([]);
  const [todosPrestadores, setTodosPrestadores] = useState([]);
  const [carregando, setCarregando] = useState(false);

  const carregarPrestadores = useCallback(async (filtroServico, filtroBusca) => {
    setCarregando(true);
    try {
      const dados = await listarPrestadores(filtroServico, filtroBusca);
      const lista = Array.isArray(dados) ? dados : [];
      setPrestadores(lista);

      // Guarda a base completa quando sem filtro para extrair serviços ativos
      if (filtroServico === 'Todas' && !filtroBusca.trim()) {
        setTodosPrestadores(lista);
      }
    } catch (erro) {
      console.error('Erro ao carregar prestadores:', erro);
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarPrestadores(servicoAtivo, busca);
    }, [carregarPrestadores, servicoAtivo, busca])
  );

  // Serviços em ordem alfabética A-Z apenas com prestadores vinculados
  const opcoesServicos = useMemo(() => {
    const nomes = new Set();

    todosPrestadores.forEach((p) => {
      if (typeof p.servicos === 'string' && p.servicos.trim()) {
        p.servicos
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((nomeServico) => nomes.add(nomeServico));
      }
    });

    const ordenados = Array.from(nomes).sort((a, b) =>
      a.localeCompare(b, 'pt-BR', { sensitivity: 'base' })
    );

    // Se nenhum serviço tiver prestador, não mostra chips de serviço (nem "Todas" sem itens)
    return ordenados.length > 0 ? ['Todas', ...ordenados] : [];
  }, [todosPrestadores]);

  return (
    <SafeAreaView style={styles.container}>
      <HeaderApp
        nomeUsuario="Usuário"
        onSair={() => navigation.replace('Inicial')}
      />

      {/* Área de busca fixa no topo */}
      <View style={styles.areaBusca}>
        <View style={styles.caixaBusca}>
          <Ionicons name="search" size={18} color="#94A3B8" />
          <TextInput
            style={styles.inputBusca}
            value={busca}
            onChangeText={setBusca}
            placeholder="Buscar: eletricista, hidráulica, pintura..."
            placeholderTextColor="#94A3B8"
            returnKeyType="search"
          />
          {busca.length > 0 && (
            <TouchableOpacity onPress={() => setBusca('')}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Filtros de Serviço em ordem A-Z (oculto se não houver serviço com prestador) */}
        {opcoesServicos.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.listaCategorias}
          >
            {opcoesServicos.map((srv) => {
              const ativa = servicoAtivo === srv;
              return (
                <TouchableOpacity
                  key={srv}
                  style={[styles.chipCategoria, ativa && styles.chipAtiva]}
                  onPress={() => setServicoAtivo(srv)}
                >
                  <Text style={[styles.textoChip, ativa && styles.textoChipAtivo]}>{srv}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <View style={styles.barraContagem}>
          <Text style={styles.textoOrdem}>⇅ Ordem A–Z</Text>
          <Text style={styles.textoContagem}>{prestadores.length} prestadores encontrados</Text>
        </View>

        {/* Banner Divulgação */}
        <View style={styles.bannerPrestador}>
          <View style={styles.iconeBanner}>
            <Ionicons name="hammer" size={22} color="#FFFFFF" />
          </View>
          <View style={styles.textoBannerContainer}>
            <Text style={styles.tituloBanner}>Você também é prestador?</Text>
            <Text style={styles.descBanner}>
              Divulgue seu trabalho para condomínios e empresas.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.botaoBanner}
            onPress={() => navigation.navigate('Ser Prestador')}
          >
            <Text style={styles.textoBotaoBanner}>Ver pacotes</Text>
          </TouchableOpacity>
        </View>

        {/* Lista de Prestadores */}
        {carregando ? (
          <ActivityIndicator size="large" color="#0F2537" style={{ marginTop: 30 }} />
        ) : prestadores.length === 0 ? (
          <View style={styles.vazioBox}>
            <Ionicons name="construct-outline" size={36} color="#94A3B8" />
            <Text style={styles.vazioTitulo}>Nenhum prestador encontrado</Text>
            <Text style={styles.vazioSub}>
              Tente outro termo na busca ou limpe o filtro de serviço selecionado.
            </Text>
          </View>
        ) : (
          prestadores.map((item) => (
            <View key={item.idUsuario} style={styles.cardPrestador}>
              <View style={styles.topoCard}>
                <View style={styles.logoBox}>
                  <Text style={styles.logoTexto}>
                    {item.nomeFantasiaPrestador?.substring(0, 2).toUpperCase()}
                  </Text>
                </View>

                <View style={styles.infoCard}>
                  <Text style={styles.nomePrestador}>{item.nomeFantasiaPrestador}</Text>
                  <Text style={styles.categoriaPrestador}>
                    {item.servicos || 'Serviços não informados'}
                  </Text>
                  <View style={styles.badgeStatus}>
                    <Ionicons
                      name={item.disponivelPrestador ? 'checkmark-circle' : 'close-circle'}
                      size={14}
                      color={item.disponivelPrestador ? '#16A34A' : '#DC2626'}
                    />
                    <Text
                      style={[
                        styles.textoBadge,
                        { color: item.disponivelPrestador ? '#16A34A' : '#DC2626' },
                      ]}
                    >
                      {item.disponivelPrestador ? 'Disponível' : 'Indisponível'}
                    </Text>
                  </View>
                </View>
              </View>

              <AppButton
                title="Ver Perfil"
                onPress={() => navigation.navigate('PerfilPrestador', { prestador: item })}
              />
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
