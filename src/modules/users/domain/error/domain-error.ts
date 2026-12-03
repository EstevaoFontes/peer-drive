export class DomainError extends Error{

    constructor(
        public message: string,
        public readonly code: string
    ){
        super(message);
        this.name = "DomainError";
    }
}