// TEXTO CHAPADO para placas, números e rótulos dentro da cena (a legenda da fala NÃO é daqui: ela vem do cena.html, por cima do quadro).
// Fontes: as typeface que vêm com o three.js (instaladas pelo npm run preparar, nada vai neste repositório).
//   droid/droid_sans_bold.typeface.json   (padrão: tem os acentos do português, Á É Í Ó Ú Â Ê Ô Ã Õ Ç)
//   helvetiker_bold.typeface.json         (a do exemplo do fígado: sem acentos; letra que falta perde o acento)
import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { grupo, retangulo } from './forma.js';

export const FONTE_PADRAO = 'droid/droid_sans_bold.typeface.json';
const fontes = {};
export async function carregarFonte(nome = FONTE_PADRAO) {
  if (!fontes[nome]) {
    const r = await fetch('/motor3d/node_modules/three/examples/fonts/' + nome);
    if (!r.ok) throw new Error(`fonte ${nome} não encontrada (rode npm run preparar)`);
    fontes[nome] = new FontLoader().parse(await r.json());
  }
  return fontes[nome];
}

// troca o que a fonte não tem: o sinal de menos e o travessão viram hífen; uma letra acentuada que falta perde o acento
export function soLetrasDaFonte(fonte, txt) {
  const g = fonte.data.glyphs;
  return [...txt].map((ch) => {
    if (g[ch] || ch === ' ' || ch === '\n') return ch;
    if (ch === '−' || ch === '–' || ch === '—') return '-';
    const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return g[base] ? base : '?';
  }).join('');
}

// texto plano (malha chapada) com uma sombra deslocada atrás; centrado na origem. Devolve { g, larg, alt }.
export function textoPlano(fonte, txt, tam, cor = '#F4F1FF', corSombra = '#14122E', { sombra = true } = {}) {
  const shapes = fonte.generateShapes(soLetrasDaFonte(fonte, txt), tam);
  const geo = new THREE.ShapeGeometry(shapes);
  geo.computeBoundingBox();
  const bb = geo.boundingBox, w0 = bb.max.x - bb.min.x, h0 = bb.max.y - bb.min.y;
  geo.translate(-(bb.min.x + w0 / 2), -(bb.min.y + h0 / 2), 0);
  const f = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(cor), side: THREE.DoubleSide }));
  const partes = [f];
  if (sombra) {
    const s = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(corSombra), side: THREE.DoubleSide }));
    s.position.set(0.05 * tam, -0.07 * tam, -0.01);
    partes.unshift(s);
  }
  return { g: grupo('texto', partes), larg: w0, alt: h0 };
}

// placa: fundo escuro arredondado com o texto claro, que cabe em `larguraMax` (unidades da cena). Devolve { g, larg, alt, k0 }.
export function placaDeTexto(fonte, txt, { tam = 0.42, larguraMax = 4.1, cor = '#F4F1FF', corSombra = '#14122E', corFundo = '#2E2B55', op = 0.92 } = {}) {
  const t = textoPlano(fonte, txt, tam, cor, corSombra);
  const k = Math.min(1, (larguraMax - 0.7) / t.larg);
  const fundo = retangulo(t.larg + 0.7 / k, t.alt + 0.55 / k, corFundo, { raio: 0.28 / k, op, grad: 'liso', z: -0.02 });
  const g = grupo('placa', [fundo, t.g]);
  g.scale.setScalar(k);
  return { g, k0: k, larg: (t.larg + 0.7 / k) * k, alt: (t.alt + 0.55 / k) * k };
}

// junta geometrias (útil para quem desenha acento ou símbolo por cima de uma letra)
export const juntar = (geos) => mergeGeometries(geos);
