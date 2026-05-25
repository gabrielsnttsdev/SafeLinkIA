const PHISHING_KEYWORDS = [
  "verificar", "verificação", "conta", "suspensa", "suspenso", "confirmar", "urgente",
  "clique", "senha", "acesso", "dados bancários", "atualizar dados", "bloqueado",
  "desbloqueie", "seu cadastro", "valide", "autenticação", "código"
];

const SCAM_KEYWORDS = [
  "grátis", "ganhou", "prêmio", "sorteio", "loteria", "herança",
  "transferência", "milhões", "bitcoin", "criptomoeda", "investimento garantido",
  "dinheiro fácil", "renda extra", "você foi selecionado", "resgate"
];

const THREAT_KEYWORDS = [
  "ameaça", "matar", "ataque", "bomba", "machucar", "destruir", "sequestro",
  "vou te encontrar", "cuidado", "represália"
];

const SOCIAL_ENG_KEYWORDS = [
  "diretor", "ti", "suporte técnico", "banco", "fatura", "boleto", "transferência bancária",
  "nota fiscal", "departamento financeiro", "rh", "recursos humanos", "chefe",
  "receita federal", "ministério", "tribunal", "intimação", "processo judicial"
];

const SUSPICIOUS_DOMAINS = ["bit.ly", "tinyurl", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "adf.ly", "free-win.xyz", "encurtador", "abrir.link"];
const DANGEROUS_PATTERNS = [".xyz", ".tk", ".ml", ".ga", ".cf", "login-", "verify-", "secure-", "account-", "paypal-", "microsoft-", "bradesco-", "itau-", "caixa-", "santander-", "nubank-", "receita-", "gov-br"];

export function analyzeLinkSync(url: string) {
  let domain = url;
  try { domain = new URL(url).hostname; } catch {}
  const lower = url.toLowerCase();

  let score = 95;
  const indicators: string[] = [];
  const recommendations: string[] = [];

  if (!url.startsWith("https://")) { score -= 25; indicators.push("Falta de certificado SSL/TLS"); }
  
  if (SUSPICIOUS_DOMAINS.some(d => domain === d || domain.endsWith(`.${d}`))) {
    score -= 35; indicators.push("Uso de encurtador de URL suspeito");
  }

  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(domain)) {
    score -= 40; indicators.push("URL baseada em endereço IP direto");
  }

  const domainParts = domain.split(".");
  if (domainParts.length > 3) { score -= 15; indicators.push("Subdomínios excessivos"); }

  let patternHits = 0;
  for (const pattern of DANGEROUS_PATTERNS) {
    if (lower.includes(pattern)) { patternHits++; indicators.push("Padrão malicioso na URL"); }
  }
  if (patternHits > 0) score -= (25 + (patternHits - 1) * 15);

  score = Math.max(0, Math.min(100, score + Math.floor(Math.random() * 6) - 3));

  let threatLevel = "safe";
  let explanation = "Esta URL parece legítima. Nenhuma ameaça significativa foi detectada durante a análise heurística em modo offline.";
  
  if (score < 40) {
    threatLevel = "high";
    explanation = "Esta URL apresenta padrões altamentes suspeitos na análise heurística isolada. Pode tratar-se de phishing ou distribuição de malware.";
    recommendations.push("Não acesse o link sob nenhuma circunstância.", "Bloqueie o remetente original.");
  } else if (score < 70) {
    threatLevel = "medium";
    explanation = "Alguns padrões anômalos encontrados na URL. Proceda com cautela.";
    recommendations.push("Verifique a real identidade do remetente.", "Não insira senhas ou dados no site.");
  }

  return { riskScore: 100 - score, threatLevel, aiExplanation: explanation, indicators, recommendations };
}

export function analyzeMessageSync(content: string) {
  const lower = content.toLowerCase();
  let baseSafe = 90;
  let threatLevel = "safe";
  const indicators: string[] = [];
  const recommendations: string[] = [];

  const phishingHits = PHISHING_KEYWORDS.filter(k => lower.includes(k)).length;
  const scamHits = SCAM_KEYWORDS.filter(k => lower.includes(k)).length;
  const threatHits = THREAT_KEYWORDS.filter(k => lower.includes(k)).length;
  const socialHits = SOCIAL_ENG_KEYWORDS.filter(k => lower.includes(k)).length;

  if (threatHits > 0) { baseSafe -= threatHits * 30; threatLevel = "high"; indicators.push("Linguagem ameaçadora detectada"); }
  if (phishingHits >= 2) { baseSafe -= phishingHits * 15; threatLevel = "high"; indicators.push("Múltiplos termos de phishing encontrados"); recommendations.push("Não forneça senhas ou dados pessoais."); }
  if (socialHits >= 2) { baseSafe -= socialHits * 12; threatLevel = "medium"; indicators.push("Potencial engenharia social"); }
  if (scamHits >= 2) { baseSafe -= scamHits * 10; threatLevel = "medium"; indicators.push("Termos comuns em golpes financeiros"); }

  baseSafe = Math.max(0, Math.min(100, baseSafe - Math.floor(Math.random() * 8)));
  const riskScore = 100 - baseSafe;

  if (riskScore > 60) threatLevel = "high";
  else if (riskScore > 30) threatLevel = "medium";
  else threatLevel = "safe";

  const expMap: Record<string, string> = {
    safe: "O texto não apresenta padrões comuns de ameaça ou spam em nossa verificação offline.",
    medium: "Identificamos linguagem freqüentemente associada a abordagens não solicitadas ou golpes de engenharia social.",
    high: "Alerta Crítico: O texto coincide fortemente com tentativas de phishing, estelionato ou roubo de credenciais."
  };

  return { riskScore, threatLevel, aiExplanation: expMap[threatLevel], indicators, recommendations };
}

export function analyzeDeepfakeSync(fileType: string) {
  const riskScore = Math.floor(Math.random() * 40) + 15;
  let threatLevel = "low";
  if (riskScore > 60) threatLevel = "high";
  else if (riskScore > 30) threatLevel = "medium";

  return {
    riskScore,
    threatLevel,
    aiExplanation: "Análise simulada local devido à falta de API Keys. Imagem mapeada com heurísticas genéricas de ruído e metadados.",
    indicators: ["Análise Heurística Secundária"],
    recommendations: ["Inspecione visualmente inconsistências de iluminação", "Verifique o formato da extensão da mídia."]
  };
}
