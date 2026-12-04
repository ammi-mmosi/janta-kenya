import { BadRequestException, Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma.service.js';
import { AuthGuard } from './auth.guard.js';
import { LoginDto, RegisterDto } from './dto.js';

@Controller('auth')
export class AuthController {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    if (!dto.phone.startsWith('+254')) throw new BadRequestException('Use a valid Kenyan phone number');
    const existing = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (existing) throw new BadRequestException('Phone number is already registered');
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const { password, ...profile } = dto;
    const user = await this.prisma.user.create({
      data: { ...profile, passwordHash, skills: dto.skills ?? [] },
      select: { id: true, phone: true, name: true, age: true, location: true, careerGoal: true, skills: true, role: true },
    });
    return { user, accessToken: this.jwt.sign({ sub: user.id, role: user.role }) };
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new BadRequestException('Invalid phone number or password');
    }
    const safe = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, phone: true, name: true, age: true, location: true, careerGoal: true, skills: true, role: true },
    });
    return { user: safe, accessToken: this.jwt.sign({ sub: user.id, role: user.role }) };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@Req() req: any) {
    return this.prisma.user.findUnique({
      where: { id: req.user.sub },
      select: { id: true, phone: true, email: true, name: true, age: true, location: true, education: true, employmentStatus: true, careerGoal: true, language: true, skills: true, role: true },
    });
  }
}

