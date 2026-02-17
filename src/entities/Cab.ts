import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from "typeorm";
import { Point } from "geojson";

export enum CabStatus {
    AVAILABLE = "AVAILABLE",
    BUSY = "BUSY"
}

@Entity()
export class Cab {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    driver_name: string;

    @Column("int", { default: 4 })
    capacity: number;

    @Column("int", { default: 0 })
    occupied_seats: number;

    @Index({ spatial: process.env.DB_TYPE === 'postgres' })
    @Column(process.env.DB_TYPE === 'postgres' ? {
        type: 'geometry',
        spatialFeatureType: 'Point',
        srid: 4326,
        nullable: true
    } : {
        type: 'simple-json',
        nullable: true
    })
    current_location: Point;

    @Column({
        type: "simple-enum",
        enum: CabStatus,
        default: CabStatus.AVAILABLE
    })
    status: CabStatus;

    @UpdateDateColumn()
    updated_at: Date;
}
