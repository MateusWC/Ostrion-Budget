# Templates de Email - Ostrion

Templates HTML profissionais para emails do Supabase.

## Como Usar:

### 1. Acesse o Supabase:
https://pqsyqwegwsvksiqwhwam.supabase.co

### 2. Navegue para Email Templates:
Authentication → Email Templates

### 3. Configure cada template:

#### Confirm Signup (Confirmação de Cadastro)
- Abra: `confirm-signup.html`
- Copie todo o conteúdo
- Cole no campo do template "Confirm Signup"
- Salve

#### Reset Password (Recuperação de Senha)
- Abra: `reset-password.html`
- Copie todo o conteúdo
- Cole no campo do template "Reset Password"
- Salve

#### Password Changed (Senha Alterada)
- Abra: `password-changed.html`
- Copie todo o conteúdo
- Cole no campo do template "Change Email Address" (ou similar)
- Salve

#### Magic Link (Link Mágico - Opcional)
- Abra: `magic-link.html`
- Copie todo o conteúdo
- Cole no campo do template "Magic Link"
- Salve

## Variáveis Disponíveis:

O Supabase substitui automaticamente estas variáveis:

- `{{ .ConfirmationURL }}` - URL de confirmação/redefinição
- `{{ .Token }}` - Token de confirmação (se necessário)
- `{{ .Email }}` - Email do usuário
- `{{ .SiteURL }}` - URL do seu site

## Features dos Templates:

✅ Design profissional e moderno
✅ Responsivo (funciona em mobile e desktop)
✅ Cores do gradiente Ostrion (azul → roxo)
✅ Botões call-to-action destacados
✅ Avisos de segurança
✅ Footer com informações da empresa
✅ Compatível com todos os clientes de email

## Customização:

Para personalizar ainda mais:
- Adicione logo (substitua o texto "Ostrion" por `<img>`)
- Mude cores alterando os valores hex (#2563eb, #9333ea)
- Adicione links de redes sociais no footer
- Traduza textos conforme necessário
