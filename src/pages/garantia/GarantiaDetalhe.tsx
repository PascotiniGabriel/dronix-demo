import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Ban, Check, Plus, X } from 'lucide-react'
import { Button, CabecalhoPagina, Campo, EstadoVazio, Input, Modal, Painel, Selo, cx, toast } from '@/components/ui'
import { useStore } from '@/store'
import { dataCurta } from '@/lib/format'
import type { EtapaGarantia, FotoOS } from '@/types'
import { ETAPAS, FLUXO, SeletorFotos, SeloEtapa, TextoGarantia, encerrado, etapa } from './comum'

export default function GarantiaDetalhe() {
  const { id } = useParams()
  const caso = useStore((s) => s.garantias.find((g) => g.id === id))
  const eq = useStore((s) => s.equipamentos.find((e) => e.id === caso?.equipamentoId))
  const cliente = useStore((s) => s.clientes.find((c) => c.id === caso?.clienteId))
  const modelos = useStore((s) => s.modelos)
  const ordens = useStore((s) => s.ordens)
  const salvar = useStore((s) => s.salvar)
  const [protocolo, setProtocolo] = useState<string | null>(null)
  const [fotosAberto, setFotosAberto] = useState(false)
  const [sel, setSel] = useState<FotoOS[]>([])
  const [ampliada, setAmpliada] = useState<string | null>(null)
  const fotosOS = useMemo(() => ordens.filter((o) => o.equipamentoId === caso?.equipamentoId).flatMap((o) => o.fotos), [ordens, caso?.equipamentoId])

  if (!caso) return <EstadoVazio titulo="Caso não encontrado" acao={<Link to="/garantia" className="text-ceu-texto underline">Voltar para garantia</Link>} />
  const atual = caso
  const modelo = modelos.find((m) => m.id === eq?.modeloId)?.nome ?? 'Drone'
  const os = ordens.find((o) => o.id === atual.osId)

  const proxima: EtapaGarantia | undefined = FLUXO[FLUXO.indexOf(atual.status) + 1]
  const podeNegar = atual.status === 'enviado' || atual.status === 'analise'

  function avancar(para: EtapaGarantia) {
    const texto = para === 'negado' ? 'Fabricante negou a garantia.' : `${etapa(para).rotulo}.`
    salvar('garantias', { ...atual, status: para, linha: [...atual.linha, { etapa: para, data: new Date().toISOString(), texto }] })
    toast.sucesso(`Caso ${atual.numero}: ${etapa(para).rotulo.toLowerCase()}`)
  }
  function alternarItem(i: number) {
    salvar('garantias', { ...atual, checklist: atual.checklist.map((c, k) => (k === i ? { ...c, feito: !c.feito } : c)) })
  }
  function salvarProtocolo() {
    salvar('garantias', { ...atual, protocolo: (protocolo ?? '').trim() || undefined })
    setProtocolo(null)
    toast.sucesso('Protocolo salvo')
  }
  function addFotos() {
    const novas = sel.filter((f) => !atual.fotos.some((x) => x.url === f.url)).map((f) => ({ id: `${f.id}-g`, url: f.url, legenda: f.legenda }))
    salvar('garantias', { ...atual, fotos: [...atual.fotos, ...novas] })
    setSel([]); setFotosAberto(false)
  }
  const feitos = atual.checklist.filter((c) => c.feito).length
  const protocoloAtual = protocolo ?? atual.protocolo ?? ''

  return (
    <div>
      <Link to="/garantia" className="mb-2 inline-flex min-h-10 items-center gap-1 text-sm text-ceu-texto"><ArrowLeft size={16} />Garantia</Link>
      <CabecalhoPagina
        titulo={<>Caso de garantia {atual.numero} <SeloEtapa status={atual.status} /></>}
        descricao={`${modelo} · ${eq?.serial ?? ''} · ${cliente?.nome ?? ''}`}
        acoes={<>
          {podeNegar && <Button variante="secundario" icone={<Ban size={16} />} onClick={() => avancar('negado')}>Marcar como negado</Button>}
          {proxima && <Button icone={<ArrowRight size={16} />} onClick={() => avancar(proxima)}>Avançar para: {etapa(proxima).rotulo}</Button>}
        </>}
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <Painel titulo="Equipamento e defeito">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-mata-suave">Equipamento</dt><dd className="font-medium">{modelo}{eq?.apelido ? ` (${eq.apelido})` : ''}</dd></div>
              <div><dt className="text-mata-suave">Número de série</dt><dd className="font-mono">{eq?.serial}</dd></div>
              <div><dt className="text-mata-suave">Cliente</dt><dd>{cliente?.nome}</dd></div>
              <div><dt className="text-mata-suave">Garantia</dt><dd>{eq && <TextoGarantia eq={eq} />}</dd></div>
              <div className="sm:col-span-2"><dt className="text-mata-suave">Defeito</dt><dd>{atual.defeito}</dd></div>
              <div><dt className="text-mata-suave">Aberto em</dt><dd>{dataCurta(atual.abertoEm)}</dd></div>
              {os && <div><dt className="text-mata-suave">Ordem de serviço</dt><dd><Link to={`/os/${os.id}`} className="text-ceu-texto underline">OS {os.numero}</Link></dd></div>}
            </dl>
            <div className="mt-4 flex flex-wrap items-end gap-2">
              <Campo rotulo="Protocolo do fabricante" className="min-w-0 flex-1 sm:max-w-xs">
                <Input value={protocoloAtual} onChange={(e) => setProtocolo(e.target.value)} placeholder="Ex.: PROT-000000" />
              </Campo>
              <Button variante="secundario" disabled={protocolo === null || protocolo.trim() === (atual.protocolo ?? '')} onClick={salvarProtocolo}>Salvar protocolo</Button>
            </div>
          </Painel>

          <Painel titulo="Checklist" acoes={<Selo>{feitos} de {atual.checklist.length}</Selo>}>
            <ul className="flex flex-col">
              {atual.checklist.map((c, i) => (
                <li key={i}>
                  <button type="button" onClick={() => alternarItem(i)} className="flex min-h-10 w-full items-center gap-3 rounded-campo px-1 py-2 text-left text-sm hover:bg-nevoa">
                    <span className={cx('flex h-6 w-6 shrink-0 items-center justify-center rounded border', c.feito ? 'border-lavoura bg-lavoura text-white' : 'border-linha bg-papel')}>{c.feito && <Check size={14} />}</span>
                    <span className={cx(c.feito && 'text-mata-suave line-through')}>{c.texto}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Painel>

          <Painel titulo="Fotos" acoes={<Button tamanho="sm" variante="secundario" icone={<Plus size={16} />} onClick={() => setFotosAberto(true)}>Adicionar das OS</Button>}>
            {atual.fotos.length === 0 ? <p className="text-sm text-mata-suave">Nenhuma foto no caso.</p> : (
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {atual.fotos.map((f) => (
                  <li key={f.id} className="relative">
                    <button type="button" onClick={() => setAmpliada(f.url)} className="block w-full overflow-hidden rounded-campo border border-linha">
                      <img src={f.url} alt={f.legenda} className="aspect-[4/3] w-full object-cover" />
                    </button>
                    <p className="mt-1 text-xs text-mata-suave">{f.legenda}</p>
                    <button type="button" aria-label="Remover foto" onClick={() => salvar('garantias', { ...atual, fotos: atual.fotos.filter((x) => x.id !== f.id) })} className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-mata/50 text-white"><X size={16} /></button>
                  </li>
                ))}
              </ul>
            )}
          </Painel>
        </div>

        <Painel titulo="Linha do tempo" className="self-start">
          <ol className="relative ml-2 border-l border-linha">
            {atual.linha.map((l, i) => (
              <li key={i} className="relative mb-4 ml-4">
                <span className={cx('absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full', l.etapa === 'negado' ? 'bg-barro' : 'bg-lavoura')} />
                <p className="text-sm font-medium">{ETAPAS.find((e) => e.id === l.etapa)?.rotulo}</p>
                <p className="text-xs tabular-nums text-mata-suave">{dataCurta(l.data)}</p>
                <p className="text-sm text-mata-suave">{l.texto}</p>
              </li>
            ))}
            {!encerrado(atual.status) && proxima && (
              <li className="relative ml-4 text-sm text-mata-suave"><span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border border-linha bg-papel" />Próximo: {etapa(proxima).rotulo}</li>
            )}
          </ol>
        </Painel>
      </div>

      <Modal
        aberto={fotosAberto} aoFechar={() => setFotosAberto(false)} titulo="Fotos das ordens de serviço" largura="lg"
        rodape={<><Button variante="secundario" onClick={() => setFotosAberto(false)}>Cancelar</Button><Button disabled={!sel.length} onClick={addFotos}>Adicionar {sel.length || ''}</Button></>}
      >
        <SeletorFotos fotosOS={fotosOS} marcadas={sel.map((f) => f.id)} aoAlternar={(f) => setSel((l) => (l.some((x) => x.id === f.id) ? l.filter((x) => x.id !== f.id) : [...l, f]))} />
      </Modal>
      <Modal aberto={!!ampliada} aoFechar={() => setAmpliada(null)} titulo="Foto" largura="lg">
        {ampliada && <img src={ampliada} alt="Foto ampliada" className="w-full rounded-campo" />}
      </Modal>
    </div>
  )
}
