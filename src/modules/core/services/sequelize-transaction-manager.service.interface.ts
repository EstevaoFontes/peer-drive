export interface ITransactionContext {
    readonly transaction: unknown;
}

export interface ITransactionManager {
    run<T>(
        callback: (transaction: ITransactionContext) => Promise<T>
    ): Promise<T>;
}

export const TRANSACTION_MANAGER_TOKEN = Symbol("ITransactionManager");