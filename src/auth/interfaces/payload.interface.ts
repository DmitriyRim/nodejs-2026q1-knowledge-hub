import { Role } from './role.enum';

export type Payload = {
  userId: string;
  login: string;
  role: Role;
};
