import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from "typeorm";
import { User } from "./User";
import { Cab } from "./Cab";
import { Point } from "geojson";

export enum BookingStatus {
    PENDING = "PENDING",
    MATCHED = "MATCHED",
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED"
}

@Entity()
export class Booking {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: "user_id" })
    user: User;

    @Column()
    user_id: string;

    @ManyToOne(() => Cab, { nullable: true })
    @JoinColumn({ name: "cab_id" })
    cab: Cab;

    @Column({ nullable: true })
    cab_id: string;

    @Index({ spatial: process.env.DB_TYPE === 'postgres' })
    @Column(process.env.DB_TYPE === 'postgres' ? {
        type: 'geometry',
        spatialFeatureType: 'Point',
        srid: 4326
    } : {
        type: 'simple-json'
    })
    source_location: Point;

    @Column(process.env.DB_TYPE === 'postgres' ? {
        type: 'geometry',
        spatialFeatureType: 'Point',
        srid: 4326
    } : {
        type: 'simple-json'
    })
    dest_location: Point;

    @Column({
        type: "simple-enum",
        enum: BookingStatus,
        default: BookingStatus.PENDING
    })
    status: BookingStatus;

    @Column("decimal", { precision: 10, scale: 2, nullable: true })
    price: number;

    @Column("int", { default: 1 })
    luggage_count: number;

    @Column("float", { default: 2.0 })
    detour_tolerance_km: number;

    @CreateDateColumn()
    created_at: Date;
}
