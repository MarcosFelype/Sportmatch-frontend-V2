import { z } from "zod";

export const usuarioSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "Informe seu e-mail.")
      .email("Informe um e-mail válido."),
    confirmEmail: z.string().trim().min(1, "Repita seu e-mail."),
    senha: z
      .string()
      .min(1, "Crie uma senha.")
      .min(8, "A senha deve ter no mínimo 8 caracteres.")
      .max(50, "A senha deve ter no máximo 50 caracteres."),
    confirmSenha: z.string().min(1, "Repita sua senha."),
    tipoUsuario: z.enum(["atleta", "organizador", "locador"], {
      errorMap: () => ({ message: "Selecione um tipo de usuário." }),
    }),
    nomeCompleto: z.string().trim().min(1, "Informe seu nome completo."),
    nomeSocial: z.string().trim(),
    genero: z.enum(["Masculino", "Feminino", "Prefiro não informar"]),
    cpf: z.string().trim().min(1, "Informe seu CPF ou CNPJ."),
    telefone: z.string().trim().min(1, "Informe seu telefone."),
    dataNascimento: z.string().min(1, "Informe sua data de nascimento."),
    cep: z
      .string()
      .trim()
      .regex(/^\d{5}-?\d{3}$/, "Informe um CEP válido com 8 números."),
    estado: z.string().trim().min(1, "Informe seu estado."),
    cidade: z.string().trim().min(1, "Informe sua cidade."),
    endereco: z.string().trim().min(1, "Informe seu endereço."),
    numero: z.string().trim().min(1, "Informe o número."),
    complemento: z.string().trim(),
    esportes: z.array(z.string()),
  })
  .refine((data) => data.email === data.confirmEmail, {
    message: "Os e-mails não coincidem.",
    path: ["confirmEmail"],
  })
  .refine((data) => data.senha === data.confirmSenha, {
    message: "As senhas não coincidem.",
    path: ["confirmSenha"],
  });

export type UsuarioFormValues = z.infer<typeof usuarioSchema>;
