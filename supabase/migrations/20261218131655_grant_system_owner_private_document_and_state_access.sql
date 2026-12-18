CREATE POLICY system_owner_read_app_state ON public.oasis_app_state
FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.active=true AND p.role='responsavel_sistema'::public.app_role));

CREATE POLICY system_owner_manage_student_documents ON public.student_documents
FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.active=true AND p.role='responsavel_sistema'::public.app_role))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.active=true AND p.role='responsavel_sistema'::public.app_role));

CREATE POLICY system_owner_manage_application_document_files ON storage.objects
FOR ALL TO authenticated
USING (bucket_id='oasis-application-documents' AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.active=true AND p.role='responsavel_sistema'::public.app_role))
WITH CHECK (bucket_id='oasis-application-documents' AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.active=true AND p.role='responsavel_sistema'::public.app_role));
