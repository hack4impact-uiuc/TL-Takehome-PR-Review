import { Model, Validator } from 'mongoose';

const validateRequest = async (body: any, model: Model<any>) => {
    try {
        await model.validate(body);
        return null;
    } catch (error) {
        return (error as Validator).message;
    }
};

export default validateRequest;
