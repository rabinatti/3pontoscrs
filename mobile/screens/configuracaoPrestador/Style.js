import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  scroll: { padding: 16, paddingBottom: 32 },
  titulo: { fontSize: 20, fontWeight: 'bold', color: '#0F2537', marginBottom: 14 },
  secaoTitulo: { fontSize: 15, fontWeight: 'bold', color: '#0F2537', marginTop: 12, marginBottom: 8 },
  linhaFoto: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex1: { flex: 1 },
  btnAdd: {
    backgroundColor: '#F37021',
    width: 46,
    height: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemLista: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  textoLista: { flex: 1, fontSize: 13, color: '#334155', marginRight: 8 },
  chipsBox: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipAtivo: { backgroundColor: '#F37021', borderColor: '#F37021' },
  chipTexto: { fontSize: 13, color: '#0F2537', fontWeight: '500' },
  chipTextoAtivo: { color: '#FFFFFF', fontWeight: 'bold' },
  acoes: { gap: 10, marginTop: 8 },
});

export default styles;
