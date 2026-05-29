import "reflect-metadata";
import type { Ref } from "@mikro-orm/core";
import {
  Entity,
  Enum,
  OneToOne,
  PrimaryKey,
  ReflectMetadataProvider,
} from "@mikro-orm/decorators/legacy";
import { MikroORM } from "@mikro-orm/sqlite";

@Entity()
class Owner {
  @PrimaryKey()
  id!: number;
}

@Entity({
  discriminatorColumn: "type",
  discriminatorMap: { dog: "Dog", cat: "Cat", bird: "Bird" },
  abstract: true,
})
abstract class Animal {
  @PrimaryKey()
  id!: number;

  @Enum()
  type!: string;
}

@Entity()
class Dog extends Animal {
  @OneToOne(() => Owner, { ref: true, owner: true })
  owner!: Ref<Owner>;
}

@Entity()
class Cat extends Animal {
  @OneToOne(() => Owner, { ref: true, owner: true })
  owner!: Ref<Owner>;
}

@Entity()
class Bird extends Animal {
  @OneToOne(() => Owner, { ref: true, owner: true })
  owner!: Ref<Owner>;
}

let orm: MikroORM;

beforeAll(async () => {
  orm = await MikroORM.init({
    dbName: ":memory:",
    entities: [Owner, Animal, Dog, Cat, Bird],
    metadataProvider: ReflectMetadataProvider,
  });
});

afterAll(async () => {
  await orm.close(true);
});

test("simple unique on owner_id is NOT generated (PR #7480 should suppress it but doesn't)", async () => {
  const sql = await orm.schema.getCreateSchemaSQL();
  console.log(sql);

  // PR #7480 said the composite is emitted "instead of" the simple unique.
  // In practice both still show up when there are 3+ STI subclasses.
  expect(sql).not.toContain("animal_owner_id_unique");
});
