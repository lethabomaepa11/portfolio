-- Reviewed development defaults. Do not overwrite existing records.
insert into public.info (id,headline,about,github,linkedin,resume) values (1,'Graduate Software Engineer at Boxfusion','At North-West University (Vaal campus), I worked on group projects, took part in hackathons and built a portal for our student society. I also started Dev Unity to help IT students in different years learn from one another.','https://github.com/lethabomaepa11','https://www.linkedin.com/in/lethabomaepa11/','/lethabo-maepa-cv.pdf') on conflict (id) do nothing;
insert into public.projects (title,slug,description,"githubUrl","demoUrl") values
('GKSS chapter portal','nwu-vaal-gkss','I built a portal for the Geekulcha Student Society at NWU Vaal to bring events and member activities together.','https://github.com/lethabomaepa11/nwu_vaal_gkss',''),
('Mosaic','mosaic','Mosaic is an ecosystem for building applications in code, visually or from a written brief.','https://github.com/lethabomaepa11/mosaic-apps','https://cloud.mosaictalent.co.za/'),
('CompoundHabits','compoundhabits','A habit journal that turns written reflections into suggested entries users can review before saving.','https://github.com/lethabomaepa11/compoundhabits','https://compoundhabits.mosaictalent.co.za/'),
('BetterBudgets','betterbudgets','A budgeting project with a spending plan and views for income, expenses and upcoming payments.','https://github.com/lethabomaepa11/betterbudgets','https://betterbudgets.vercel.app/'),
('CompetitionOS','competitionos','A project for organising competitions and following results.','https://github.com/lethabomaepa11/competition-os','https://compete-za.vercel.app/'),
('MosaicTalent','mosaictalent','A collaboration project for developers looking for teammates and projects.','https://github.com/lethabomaepa11/mosaic-talent','https://mosaictalent.co.za/'),
('CoLearnSpace','colearnspace','A learning project that connects courses with challenges and a space to share projects.','https://github.com/lethabomaepa11/colearnspace','https://colearn.mosaictalent.co.za/')
on conflict (slug) do nothing;
