# Planejamento de Reformulação --- Braço Interativo Mobile 2.0

**Projeto:** Reformulação da experiência mobile do Braço Interativo\
**Escopo:** UX/UI, interação por toque, responsividade e validação\
**Versão:** 1.0

------------------------------------------------------------------------

## 1. Visão geral

Reformular a interface mobile do Braço Interativo para oferecer uma
experiência natural em smartphones, mantendo a compatibilidade funcional
com a versão desktop.

O objetivo não é simplesmente comprimir a interface desktop em uma tela
menor, mas reorganizar a experiência considerando as características de
interação dos dispositivos móveis.

### Objetivos principais

-   Facilitar a seleção de notas e casas.
-   Melhorar a visualização do braço.
-   Reduzir o espaço desperdiçado.
-   Organizar os controles de maneira intuitiva.
-   Melhorar a navegação entre instrumentos e acordes.
-   Eliminar elementos que atrapalham a interação.
-   Preservar as funcionalidades existentes.

## 2. Diagnóstico da versão atual

Com base nas capturas fornecidas, foram identificados os seguintes
pontos:

1.  O braço interativo ocupa muito espaço vertical no celular.
2.  A versão mobile exibe poucas casas simultaneamente.
3.  Elementos da interface disputam espaço com a área de edição.
4.  A navegação inferior consome espaço útil.
5.  Os controles ficam distribuídos de maneira pouco conveniente para o
    toque.
6.  Elementos flutuantes podem sobrepor o conteúdo.
7.  A interface aparenta priorizar a adaptação do desktop, em vez da
    experiência mobile.

### Diretriz central

A área de interação musical deve ser o elemento central da interface,
recebendo prioridade de espaço e atenção visual.

> Observação: as capturas mostram instrumentos diferentes (Ukulele no
> celular e Guitarra no desktop). A comparação de escala e comportamento
> deve ser repetida usando o mesmo instrumento.

## 3. Princípios de experiência mobile

-   **Mobile-first:** projetar a disposição dos elementos para telas
    pequenas.
-   **Área de interação prioritária:** o braço deve receber o maior
    espaço útil possível.
-   **Controles acessíveis:** ações frequentes devem ficar próximas da
    área de trabalho.
-   **Feedback imediato:** toda interação deve produzir uma resposta
    visual clara.
-   **Consistência funcional:** a versão mobile deve preservar os
    recursos da versão desktop.
-   **Adaptação, não duplicação:** manter a mesma lógica musical e
    adaptar a apresentação.

## 4. Nova arquitetura da interface

### 4.1. Cabeçalho compacto

Reorganizar o cabeçalho para apresentar:

-   Nome da ferramenta.
-   Instrumento selecionado.
-   Acesso à seleção de instrumentos.
-   Acesso à seleção de acordes.

Evitar cabeçalhos altos e controles desnecessários.

### 4.2. Seletor de instrumentos

Criar um seletor compacto e acessível para:

-   Guitarra.
-   Baixo.
-   Ukulele.
-   Piano.

A troca de instrumento deve atualizar a área de visualização sem perder
desnecessariamente o contexto de edição. O comportamento exato deve
respeitar as regras já existentes no sistema.

### 4.3. Área principal: braço interativo

Esta será a principal área da ferramenta.

Requisitos:

-   Utilizar a largura disponível da tela.
-   Exibir inicialmente aproximadamente 5 a 6 casas, ajustando a
    quantidade ao instrumento e ao tamanho da tela.
-   Permitir navegação horizontal pelas demais casas.
-   Manter cordas e numeração legíveis.
-   Ampliar as regiões clicáveis.
-   Preservar a proporção visual do instrumento.
-   Destacar visualmente as notas selecionadas.

A rolagem horizontal deve permitir explorar outras regiões do braço sem
reduzir excessivamente os elementos.

### 4.4. Painel de informações musicais

Criar uma área próxima ao braço para apresentar, conforme os dados já
disponíveis:

-   Acorde selecionado.
-   Notas que compõem o acorde.
-   Nota atualmente selecionada.
-   Posição da nota no braço.
-   Outras informações musicais existentes na versão desktop.

O painel deve ser compacto e não competir com a área principal.

### 4.5. Barra de ferramentas inferior

Criar uma barra de ações com acesso rápido a:

-   Desfazer.
-   Refazer.
-   Limpar.
-   Mostrar notas.
-   Escolher acorde.
-   Alternar visualização.

Ações menos utilizadas podem ficar em um menu secundário. Não remover
recursos existentes apenas para simplificar a interface.

## 5. Interações e gestos

### 5.1. Seleção de notas

-   Toque em uma casa para adicionar ou selecionar uma nota, respeitando
    a lógica atual.
-   Um novo toque na mesma posição pode remover a nota, caso esse
    comportamento seja compatível com o modelo de edição.
-   Identificar imediatamente a nota selecionada.
-   Fornecer feedback visual após cada interação.

### 5.2. Navegação

-   Deslizar horizontalmente para percorrer as casas.
-   Manter os controles essenciais acessíveis.
-   Evitar conflitos entre rolagem e seleção.
-   Considerar alternativas de navegação por botões quando o gesto não
    for conveniente.

### 5.3. Edição

-   Disponibilizar desfazer e refazer, se já existirem ou puderem ser
    implementados sem comprometer o estado musical.
-   Permitir limpar o braço.
-   Preservar o estado durante mudanças de orientação, quando
    tecnicamente possível.

### 5.4. Feedback

-   Identificação da nota.
-   Destaque das posições selecionadas.
-   Atualização das informações musicais em tempo real.
-   Estados visuais claros para controles ativos e inativos.

## 6. Modo paisagem

Implementar uma experiência alternativa para o celular na orientação
horizontal.

Características:

-   Braço ocupando a maior parte da largura.
-   Maior quantidade de casas visíveis.
-   Controles compactos.
-   Menor necessidade de rolagem.
-   Melhor aproveitamento da tela.

O modo paisagem deve ser opcional. A ferramenta também precisa continuar
utilizável na orientação vertical.

## 7. Modo imersivo

Durante a utilização do braço interativo, reduzir interferências
externas.

Avaliar:

-   Ocultar ou recolher a navegação inferior.
-   Ocultar ou reposicionar widgets flutuantes.
-   Recolher o acesso ao blog.
-   Evitar que anúncios ou elementos externos cubram a área de
    interação.
-   Priorizar a ferramenta sem eliminar acessos importantes do restante
    do site.

## 8. Arquitetura técnica

Evitar duplicar a lógica musical.

A implementação deve preservar:

-   Sistema de notas.
-   Sistema de acordes.
-   Estrutura de instrumentos.
-   Regras de afinação.
-   Estado de seleção.
-   Funcionalidades de reprodução e visualização existentes.

### Estratégia de implementação

Criar uma camada de apresentação responsiva.

**Desktop** - Preservar a disposição atual sempre que possível. -
Aproveitar a largura disponível. - Evitar regressões na experiência
existente.

**Mobile** - Reorganizar os controles. - Priorizar interação por
toque. - Adaptar dimensões e espaçamentos. - Utilizar navegação
horizontal quando apropriado.

### Cuidados técnicos

-   Não depender de hover.
-   Preferir áreas de toque de pelo menos 44 × 44 CSS pixels quando
    possível.
-   Evitar rolagem acidental.
-   Considerar as áreas seguras dos smartphones.
-   Preservar acessibilidade e contraste.
-   Evitar que menus e barras fixas cubram o braço.
-   Testar diferentes densidades e dimensões de tela.

## 9. Etapas de desenvolvimento

### Fase 1 --- Auditoria

-   Analisar HTML, CSS e JavaScript existentes.
-   Identificar componentes e dependências.
-   Mapear todas as funcionalidades.
-   Identificar problemas de responsividade.
-   Verificar o comportamento de cada instrumento.
-   Comparar as versões usando o mesmo instrumento e o mesmo acorde.

**Entrega:** diagnóstico técnico e inventário funcional.

### Fase 2 --- Reestruturação visual

-   Criar o novo layout mobile.
-   Reorganizar o cabeçalho.
-   Reorganizar o seletor de instrumentos.
-   Criar a barra de ferramentas inferior.
-   Redimensionar a área do braço.
-   Definir o comportamento de rolagem.

**Entrega:** estrutura visual mobile.

### Fase 3 --- Interações

-   Implementar áreas de toque ampliadas.
-   Ajustar seleção e remoção de notas.
-   Implementar navegação horizontal.
-   Integrar os controles de edição.
-   Garantir feedback visual.
-   Verificar conflitos entre gestos.

**Entrega:** ferramenta mobile interativa.

### Fase 4 --- Recursos complementares

-   Implementar modo paisagem.
-   Implementar modo imersivo.
-   Adicionar desfazer e refazer, caso ainda não existam.
-   Melhorar a apresentação das informações musicais.
-   Realizar refinamentos visuais.

**Entrega:** versão mobile completa.

### Fase 5 --- Testes e otimização

-   Testar diferentes tamanhos de tela.
-   Testar instrumentos individualmente.
-   Verificar seleção de notas.
-   Testar acordes e afinações.
-   Testar navegação horizontal.
-   Testar mudanças de orientação.
-   Comparar funcionalidades com a versão desktop.
-   Corrigir regressões e problemas de desempenho.

**Entrega:** versão validada.

## 10. Critérios de aceitação

A reformulação será considerada concluída quando:

-   Todas as funcionalidades existentes continuarem disponíveis.
-   A seleção de notas funcionar corretamente por toque.
-   A navegação horizontal não prejudicar a edição.
-   O braço permanecer legível.
-   Os controles não cobrirem as casas.
-   A interface funcionar em diferentes tamanhos de celular.
-   O modo paisagem funcionar corretamente.
-   Não houver perda indevida de informações ao alternar instrumentos ou
    orientação.
-   A versão desktop continuar funcionando.
-   Não houver regressões nas regras musicais.

## 11. Ordem de prioridade

  Prioridade            Implementação
  --------------------- --------------------------------
  P0 --- Essencial      Reestruturação do braço mobile
  P0 --- Essencial      Áreas de toque ampliadas
  P0 --- Essencial      Navegação horizontal
  P0 --- Essencial      Organização dos controles
  P1 --- Alta           Painel de informações musicais
  P1 --- Alta           Modo paisagem
  P1 --- Alta           Modo imersivo
  P2 --- Complementar   Atalhos e gestos adicionais
  P2 --- Complementar   Refinamentos visuais

## 12. Riscos e cuidados

  -----------------------------------------------------------------------
  Risco                               Prevenção
  ----------------------------------- -----------------------------------
  Rolagem confundida com seleção      Definir áreas e comportamento dos
                                      gestos

  Perda do estado de edição           Centralizar e preservar o estado da
                                      ferramenta

  Diferenças entre instrumentos       Testar cada instrumento
                                      separadamente

  Regressão no desktop                Manter testes de compatibilidade

  Controles cobrindo o braço          Considerar barras fixas e áreas
                                      seguras

  Excesso de recursos na tela         Priorizar ações frequentes e
                                      agrupar as demais
  -----------------------------------------------------------------------

## 13. Diretriz final

O desenvolvimento deve partir da estrutura existente, preservando a
lógica musical e evitando reconstruções desnecessárias.

A prioridade é melhorar a experiência de utilização no celular, não
modificar a identidade visual ou remover funcionalidades sem
justificativa.

**Resultado esperado:** uma ferramenta com a mesma capacidade funcional
no computador e no celular, mas com uma interface adequada às
características de cada dispositivo.

## 14. Próximo passo

Obter o código-fonte HTML, CSS e JavaScript ou o projeto completo da
ferramenta.

A partir dessa auditoria, será possível: 1. Identificar o que já existe.
2. Separar adaptações visuais de mudanças funcionais. 3. Definir os
componentes que precisam ser modificados. 4. Elaborar tarefas técnicas
específicas. 5. Implementar por etapas, validando cada entrega.
