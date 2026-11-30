/* eslint-disable */
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** A date-time string at UTC, such as 2019-12-03T09:54:33Z, compliant with the date-time format. */
  DateTime: { input: string; output: string; }
};

/** Resultado de uma autenticação bem-sucedida */
export type AuthPayload = {
  __typename?: 'AuthPayload';
  /** JWT a ser enviado em `Authorization: Bearer <token>` */
  accessToken: Scalars['String']['output'];
  user: User;
};

/** Provedor de login social */
export type AuthProvider =
  | 'FACEBOOK'
  | 'GOOGLE';

/** Categoria de veículo */
export type Category = {
  __typename?: 'Category';
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

/** Local de retirada e devolução de veículos */
export type Location = {
  __typename?: 'Location';
  address: Scalars['String']['output'];
  city: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  /** Sigla da UF (ex.: SP) */
  state: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

/** Credenciais de login com email e senha */
export type LoginInput = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type Mutation = {
  __typename?: 'Mutation';
  /** Login social (uso interno do servidor web; exige x-internal-api-key) */
  authenticateWithProvider: AuthPayload;
  /** Login com email e senha */
  login: AuthPayload;
  /** Cadastro com email e senha */
  register: AuthPayload;
};


export type MutationAuthenticateWithProviderArgs = {
  input: ProviderAuthInput;
};


export type MutationLoginArgs = {
  input: LoginInput;
};


export type MutationRegisterArgs = {
  input: RegisterInput;
};

/** Identidade obtida de um provedor social (uso interno: servidor Next -> API) */
export type ProviderAuthInput = {
  email: Scalars['String']['input'];
  /** Se o provedor garante que o email foi verificado */
  emailVerified: Scalars['Boolean']['input'];
  image?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  provider: AuthProvider;
  /** Id do usuário no provedor */
  providerAccountId: Scalars['String']['input'];
};

export type Query = {
  __typename?: 'Query';
  /** Categorias de veículos, ordenadas por nome */
  categories: Array<Category>;
  /** Locais de retirada e devolução, ordenados por nome */
  locations: Array<Location>;
  /** Usuário autenticado */
  me: User;
  /** Veículos disponíveis da frota, opcionalmente filtrados por categoria, ordenados por marca e modelo */
  vehicles: Array<Vehicle>;
};


export type QueryVehiclesArgs = {
  categoryId?: InputMaybe<Scalars['ID']['input']>;
};

/** Dados para cadastro com email e senha */
export type RegisterInput = {
  email: Scalars['String']['input'];
  name: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

/** Tipo de transmissão (câmbio) do veículo */
export type Transmission =
  | 'AUTOMATIC'
  | 'MANUAL';

/** Usuário do Hermex */
export type User = {
  __typename?: 'User';
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['String']['output'];
  /** Quando o email foi verificado */
  emailVerified?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['ID']['output'];
  /** URL da foto de perfil */
  image?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  role: UserRole;
  updatedAt: Scalars['DateTime']['output'];
};

/** Papel (perfil de acesso) do usuário */
export type UserRole =
  | 'ADMIN'
  | 'CUSTOMER';

/** Veículo da frota */
export type Vehicle = {
  __typename?: 'Vehicle';
  /** Indica se o veículo pode ser ofertado para locação */
  available: Scalars['Boolean']['output'];
  /** Marca (ex.: Hyundai) */
  brand: Scalars['String']['output'];
  category?: Maybe<Category>;
  createdAt: Scalars['DateTime']['output'];
  /** Valor da diária em reais */
  dailyRate: Scalars['Float']['output'];
  id: Scalars['ID']['output'];
  /** URL da imagem do veículo */
  imageUrl?: Maybe<Scalars['String']['output']>;
  /** Placa do veículo */
  licensePlate: Scalars['String']['output'];
  /** Modelo (ex.: HB20) */
  model: Scalars['String']['output'];
  transmission: Transmission;
  updatedAt: Scalars['DateTime']['output'];
  /** Ano do modelo */
  year: Scalars['Int']['output'];
};

export type LoginMutationVariables = Exact<{
  input: LoginInput;
}>;


export type LoginMutation = { __typename?: 'Mutation', login: { __typename?: 'AuthPayload', accessToken: string, user: { __typename?: 'User', id: string, email: string, name: string, image?: string | null, role: UserRole } } };

export type AuthenticateWithProviderMutationVariables = Exact<{
  input: ProviderAuthInput;
}>;


export type AuthenticateWithProviderMutation = { __typename?: 'Mutation', authenticateWithProvider: { __typename?: 'AuthPayload', accessToken: string, user: { __typename?: 'User', id: string, email: string, name: string, image?: string | null, role: UserRole } } };

export type MeQueryVariables = Exact<{ [key: string]: never; }>;


export type MeQuery = { __typename?: 'Query', me: { __typename?: 'User', id: string, email: string, name: string, image?: string | null, role: UserRole, emailVerified?: string | null, createdAt: string } };


export const LoginDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Login"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LoginInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accessToken"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"image"}},{"kind":"Field","name":{"kind":"Name","value":"role"}}]}}]}}]}}]} as unknown as DocumentNode<LoginMutation, LoginMutationVariables>;
export const AuthenticateWithProviderDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AuthenticateWithProvider"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ProviderAuthInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"authenticateWithProvider"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accessToken"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"image"}},{"kind":"Field","name":{"kind":"Name","value":"role"}}]}}]}}]}}]} as unknown as DocumentNode<AuthenticateWithProviderMutation, AuthenticateWithProviderMutationVariables>;
export const MeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"me"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"image"}},{"kind":"Field","name":{"kind":"Name","value":"role"}},{"kind":"Field","name":{"kind":"Name","value":"emailVerified"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<MeQuery, MeQueryVariables>;