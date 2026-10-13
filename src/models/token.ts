import { Schema, model, Types } from 'mongoose';

interface IToken {
    token: String;
    userId: Types.ObjectId
}

const tokenSchema = new Schema<IToken>({
    token: {
        types: String,
        require: true,
    },
    userId: {
        type: Schema.Types.ObjectId,
        requrie: true,
    },
});

export default model<IToken>('Token', tokenSchema);