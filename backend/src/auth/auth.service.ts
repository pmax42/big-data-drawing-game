import {Injectable, UnauthorizedException} from '@nestjs/common';
import {JwtService} from '@nestjs/jwt';
import {InjectModel} from '@nestjs/mongoose';
import {Model} from 'mongoose';
import {User, UserDocument} from '../models/user.model';
import {LoginDto} from './dto/login.dto';
import {HashService} from './services/hash.service';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User.name) private userModel: Model<UserDocument>,
        private jwtService: JwtService,
        private hashService: HashService,
    ) {
    }

    async validateUser(loginDto: LoginDto): Promise<any> {
        const {username, password} = loginDto;
        const user = await this.userModel.findOne({username}).exec();

        if (!user) {
            throw new UnauthorizedException("L'utilisateur n'existe pas");
        }

        const isPasswordValid = await this.hashService.checkPassword(user, password);

        if (!isPasswordValid) {
            throw new UnauthorizedException('Mauvais mot de passe');
        }

        // Remove hashPassword from the returned object
        const {hashPassword, ...result} = user.toObject();
        return result;
    }

    async login(user: UserDocument) {
        const payload = {username: user.username, sub: user._id, roles: user.roles};
        return {
            access_token: this.jwtService.sign(payload),
            user
        };
    }

    async register(username: string, password: string): Promise<any> {
        // Check if user already exists
        const existingUser = await this.userModel.findOne({username}).exec();
        if (existingUser) {
            throw new UnauthorizedException('Ce nom d\'utilisateur existe déjà');
        }

        // Hash the password
        const hashPassword = await this.hashService.hashPassword(password);

        // Create new user
        const newUser = new this.userModel({
            username,
            hashPassword,
        });

        const savedUser = await newUser.save();
        const userObject = savedUser.toObject();
        const {hashPassword: password_hash, ...result} = userObject;
        return result;
    }
}
