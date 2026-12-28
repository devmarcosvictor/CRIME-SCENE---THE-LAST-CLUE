# Crime Scene — The Last Clue

Protótipo web estático do jogo de investigação criminal.

## Executar

Abra `index.html` em um navegador moderno. Para evitar restrições locais de alguns navegadores, sirva a pasta com:

```powershell
py -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Controles

- Lance os dados para definir o movimento.
- Clique em casas azuis/cinzas acessíveis para mover o investigador.
- Entre em salas para selecionar o local da hipótese.
- Apresente hipóteses para receber refutações secretas.
- Use a confirmação da acusação final para resolver o caso.

Este primeiro protótipo estabelece a base visual e os ciclos principais. Conteúdos completos de cartas, personagens, regras e expansão permanecem no `Prompt.md`.
