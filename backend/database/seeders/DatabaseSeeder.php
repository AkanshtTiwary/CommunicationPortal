<?php

namespace Database\Seeders;

use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with demo data.
     */
    public function run(): void
    {
        // Admin
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@ptportal.test',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Teachers
        $teacher1 = User::create([
            'name' => 'Sarah Johnson',
            'email' => 'teacher1@ptportal.test',
            'password' => Hash::make('password'),
            'role' => 'teacher',
            'phone' => '555-0101',
            'is_active' => true,
        ]);

        $teacher2 = User::create([
            'name' => 'Michael Chen',
            'email' => 'teacher2@ptportal.test',
            'password' => Hash::make('password'),
            'role' => 'teacher',
            'phone' => '555-0102',
            'is_active' => true,
        ]);

        // Parents
        $parent1 = User::create([
            'name' => 'Emily Davis',
            'email' => 'parent1@ptportal.test',
            'password' => Hash::make('password'),
            'role' => 'parent',
            'phone' => '555-0201',
            'is_active' => true,
        ]);

        $parent2 = User::create([
            'name' => 'Robert Wilson',
            'email' => 'parent2@ptportal.test',
            'password' => Hash::make('password'),
            'role' => 'parent',
            'phone' => '555-0202',
            'is_active' => true,
        ]);

        // Students
        $student1 = Student::create([
            'name' => 'Emma Davis',
            'dob' => '2015-03-15',
            'grade_level' => '5',
            'class_section' => 'Section A',
        ]);

        $student2 = Student::create([
            'name' => 'Liam Wilson',
            'dob' => '2014-07-22',
            'grade_level' => '6',
            'class_section' => 'Section B',
        ]);

        $student3 = Student::create([
            'name' => 'Sophia Davis',
            'dob' => '2016-11-08',
            'grade_level' => '4',
            'class_section' => 'Section A',
        ]);

        // Assign parents to students
        $student1->parents()->attach($parent1->id, ['relationship' => 'mother']);
        $student3->parents()->attach($parent1->id, ['relationship' => 'mother']);
        $student2->parents()->attach($parent2->id, ['relationship' => 'father']);

        // Assign teachers to students
        $student1->teachers()->attach($teacher1->id, ['subject' => 'Mathematics']);
        $student1->teachers()->attach($teacher2->id, ['subject' => 'Science']);
        $student2->teachers()->attach($teacher1->id, ['subject' => 'Mathematics']);
        $student2->teachers()->attach($teacher2->id, ['subject' => 'English']);
        $student3->teachers()->attach($teacher1->id, ['subject' => 'Mathematics']);

        // Sample updates
        \App\Models\Update::create([
            'teacher_id' => $teacher1->id,
            'student_id' => $student1->id,
            'type' => 'grade',
            'title' => 'Math Quiz #3',
            'description' => 'Emma scored excellently on the fractions quiz. Great improvement!',
            'grade_value' => 92.50,
            'is_visible_to_parent' => true,
        ]);

        \App\Models\Update::create([
            'teacher_id' => $teacher1->id,
            'student_id' => $student2->id,
            'type' => 'assignment',
            'title' => 'Science Project Submitted',
            'description' => 'Liam submitted his volcano project. Very creative approach.',
            'is_visible_to_parent' => true,
        ]);

        \App\Models\Update::create([
            'teacher_id' => $teacher2->id,
            'student_id' => $student1->id,
            'type' => 'behavior',
            'title' => 'Excellent Class Participation',
            'description' => 'Emma has been very active in class discussions this week.',
            'is_visible_to_parent' => true,
        ]);

        \App\Models\Update::create([
            'teacher_id' => $teacher1->id,
            'student_id' => $student3->id,
            'type' => 'grade',
            'title' => 'Addition & Subtraction Test',
            'description' => 'Sophia did well on the test. Needs more practice with borrowing.',
            'grade_value' => 78.00,
            'is_visible_to_parent' => true,
        ]);
    }
}
